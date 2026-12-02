import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import {
  computeStudentReadiness,
  db,
  hashPassword,
  initDatabase,
  seedStudentStarterData,
  verifyPassword,
} from './src/server/db.ts';
import { type AuthenticatedRequest, requireAuth, signSessionToken } from './src/server/auth.ts';
import {
  hasGeminiKey,
  runCareerAgentAI,
  runDiscoverAssessmentAI,
  runInterviewPrepAI,
  runProjectSuggestionsAI,
  runResumeFeedbackAI,
  runRoadmapGeneratorAI,
  runSkillGapAnalysisAI,
} from './src/server/gemini.ts';

initDatabase();

const app = express();
app.use(express.json({ limit: '1mb' }));

// Health & AI availability status (never leaks secrets)
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    aiConfigured: hasGeminiKey(),
    database: 'sqlite',
  });
});

// Auth: Register new student
app.post('/api/auth/register', (req, res) => {
  try {
    const { name, email, password, college, degree, yearOfStudy, careerGoal } = req.body ?? {};
    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
      return;
    }
    if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!password || typeof password !== 'string' || password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters long.' });
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    const existing = db.prepare(`SELECT id FROM students WHERE email = ?`).get(cleanEmail);
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
      return;
    }

    const cleanGoal = typeof careerGoal === 'string' && careerGoal.trim() ? careerGoal.trim() : 'Full-Stack Software Engineer';
    const info = db
      .prepare(
        `INSERT INTO students (name, email, password_hash, college, degree, year_of_study, career_goal, ai_memory_consent, is_demo)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1, 0)`
      )
      .run(
        name.trim(),
        cleanEmail,
        hashPassword(password),
        typeof college === 'string' ? college.trim() : '',
        typeof degree === 'string' && degree.trim() ? degree.trim() : 'B.Tech Computer Science',
        typeof yearOfStudy === 'string' && yearOfStudy.trim() ? yearOfStudy.trim() : '1st Year',
        cleanGoal
      );

    const studentId = Number(info.lastInsertRowid);
    seedStudentStarterData(studentId, cleanGoal, false);
    const token = signSessionToken(studentId, cleanEmail);
    res.status(201).json({ token });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Unable to create student account.' });
  }
});

// Auth: Sign in existing student
app.post('/api/auth/login', (req, res) => {
  try {
    const { email, password } = req.body ?? {};
    if (!email || !password || typeof email !== 'string' || typeof password !== 'string') {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }
    const cleanEmail = email.trim().toLowerCase();
    const student = db
      .prepare(`SELECT id, email, password_hash FROM students WHERE email = ?`)
      .get(cleanEmail) as { id: number; email: string; password_hash: string } | undefined;

    if (!student || !verifyPassword(password, student.password_hash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const token = signSessionToken(student.id, student.email);
    res.json({ token });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Unable to sign in.' });
  }
});

// Auth: 1-click Demo Workspace session
app.post('/api/auth/demo', (_req, res) => {
  const demo = db
    .prepare(`SELECT id, email FROM students WHERE email = ?`)
    .get('ananya.demo@careeros.edu') as { id: number; email: string } | undefined;
  if (!demo) {
    res.status(500).json({ error: 'Demo student profile unavailable.' });
    return;
  }
  const token = signSessionToken(demo.id, demo.email);
  res.json({ token });
});

// Helper to fetch full connected student workspace state
function getStudentWorkspace(studentId: number) {
  const student = db
    .prepare(
      `SELECT id, name, email, college, degree, year_of_study, career_goal, interests_json, ai_memory_consent, is_demo, created_at
       FROM students WHERE id = ?`
    )
    .get(studentId) as Record<string, unknown> | undefined;

  if (!student) return null;

  const skills = db
    .prepare(`SELECT * FROM skills WHERE student_id = ? ORDER BY id ASC`)
    .all(studentId);
  const roadmap = db
    .prepare(`SELECT * FROM roadmap_items WHERE student_id = ? ORDER BY week_number ASC, id ASC`)
    .all(studentId);
  const projects = db
    .prepare(`SELECT * FROM projects WHERE student_id = ? ORDER BY id DESC`)
    .all(studentId);
  const applications = db
    .prepare(`SELECT * FROM applications WHERE student_id = ? ORDER BY id DESC`)
    .all(studentId);
  const identity = db
    .prepare(`SELECT * FROM identity_profiles WHERE student_id = ?`)
    .get(studentId);
  const assessments = db
    .prepare(`SELECT * FROM assessments WHERE student_id = ? ORDER BY id DESC LIMIT 3`)
    .all(studentId);
  const interviews = db
    .prepare(`SELECT * FROM interview_sessions WHERE student_id = ? ORDER BY id DESC LIMIT 8`)
    .all(studentId);
  const messages = db
    .prepare(`SELECT * FROM agent_messages WHERE student_id = ? ORDER BY id ASC LIMIT 30`)
    .all(studentId);

  const readiness = computeStudentReadiness(studentId);

  return {
    student: {
      ...student,
      interests: JSON.parse(String(student.interests_json || '[]')),
      ai_memory_consent: Boolean(student.ai_memory_consent),
      is_demo: Boolean(student.is_demo),
    },
    readiness,
    skills,
    roadmap,
    projects,
    applications,
    identity,
    assessments: assessments.map((a: unknown) => {
      const row = a as Record<string, unknown>;
      return {
        ...row,
        answers: JSON.parse(String(row.answers_json || '{}')),
        recommendedPaths: JSON.parse(String(row.recommended_paths_json || '[]')),
        strengths: JSON.parse(String(row.strengths_json || '[]')),
      };
    }),
    interviews,
    messages,
    aiConfigured: hasGeminiKey(),
  };
}

// Get connected workspace
app.get('/api/workspace', requireAuth, (req: AuthenticatedRequest, res) => {
  const data = getStudentWorkspace(req.studentId!);
  if (!data) {
    res.status(404).json({ error: 'Student profile not found.' });
    return;
  }
  res.json(data);
});

// Update student profile & memory consent
app.put('/api/student/profile', requireAuth, (req: AuthenticatedRequest, res) => {
  const { name, college, degree, yearOfStudy, careerGoal, interests, aiMemoryConsent } = req.body ?? {};
  const studentId = req.studentId!;
  const current = db.prepare(`SELECT * FROM students WHERE id = ?`).get(studentId) as Record<string, unknown> | undefined;
  if (!current) {
    res.status(404).json({ error: 'Profile not found.' });
    return;
  }

  const cleanInterests = Array.isArray(interests)
    ? JSON.stringify(interests.map((x) => String(x).trim()).filter(Boolean).slice(0, 8))
    : String(current.interests_json);

  db.prepare(
    `UPDATE students
     SET name = ?, college = ?, degree = ?, year_of_study = ?, career_goal = ?, interests_json = ?, ai_memory_consent = ?
     WHERE id = ?`
  ).run(
    typeof name === 'string' && name.trim() ? name.trim() : current.name,
    typeof college === 'string' ? college.trim() : current.college,
    typeof degree === 'string' && degree.trim() ? degree.trim() : current.degree,
    typeof yearOfStudy === 'string' && yearOfStudy.trim() ? yearOfStudy.trim() : current.year_of_study,
    typeof careerGoal === 'string' && careerGoal.trim() ? careerGoal.trim() : current.career_goal,
    cleanInterests,
    typeof aiMemoryConsent === 'boolean' ? (aiMemoryConsent ? 1 : 0) : current.ai_memory_consent,
    studentId
  );

  res.json(getStudentWorkspace(studentId));
});

// Skills CRUD
app.post('/api/skills', requireAuth, (req: AuthenticatedRequest, res) => {
  const { name, category, currentLevel, targetLevel } = req.body ?? {};
  if (!name || typeof name !== 'string') {
    res.status(400).json({ error: 'Skill name is required.' });
    return;
  }
  const cur = Math.min(5, Math.max(1, Number(currentLevel) || 1));
  const tgt = Math.min(5, Math.max(1, Number(targetLevel) || 4));
  const status = cur >= tgt ? 'acquired' : cur <= tgt - 2 ? 'gap' : 'in_progress';

  db.prepare(
    `INSERT INTO skills (student_id, name, category, current_level, target_level, status) VALUES (?, ?, ?, ?, ?, ?)`
  ).run(req.studentId!, name.trim(), typeof category === 'string' && category.trim() ? category.trim() : 'Core Skill', cur, tgt, status);

  res.status(201).json(getStudentWorkspace(req.studentId!));
});

app.patch('/api/skills/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  const id = Number(req.params.id);
  const existing = db
    .prepare(`SELECT * FROM skills WHERE id = ? AND student_id = ?`)
    .get(id, req.studentId!) as { current_level: number; target_level: number } | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Skill not found.' });
    return;
  }
  const cur = Math.min(5, Math.max(1, Number(req.body?.currentLevel ?? existing.current_level)));
  const tgt = Math.min(5, Math.max(1, Number(req.body?.targetLevel ?? existing.target_level)));
  const status = cur >= tgt ? 'acquired' : cur <= tgt - 2 ? 'gap' : 'in_progress';

  db.prepare(`UPDATE skills SET current_level = ?, target_level = ?, status = ?, updated_at = datetime('now') WHERE id = ? AND student_id = ?`).run(
    cur,
    tgt,
    status,
    id,
    req.studentId!
  );
  res.json(getStudentWorkspace(req.studentId!));
});

app.delete('/api/skills/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  db.prepare(`DELETE FROM skills WHERE id = ? AND student_id = ?`).run(Number(req.params.id), req.studentId!);
  res.json(getStudentWorkspace(req.studentId!));
});

// Roadmap CRUD
app.post('/api/roadmap', requireAuth, (req: AuthenticatedRequest, res) => {
  const { weekNumber, title, description, category, dueLabel } = req.body ?? {};
  if (!title || typeof title !== 'string') {
    res.status(400).json({ error: 'Milestone title is required.' });
    return;
  }
  db.prepare(
    `INSERT INTO roadmap_items (student_id, week_number, title, description, category, status, due_label) VALUES (?, ?, ?, ?, ?, 'pending', ?)`
  ).run(
    req.studentId!,
    Math.max(1, Number(weekNumber) || 1),
    title.trim(),
    typeof description === 'string' ? description.trim() : '',
    typeof category === 'string' && category.trim() ? category.trim() : 'Core Skill',
    typeof dueLabel === 'string' && dueLabel.trim() ? dueLabel.trim() : `Week ${Number(weekNumber) || 1}`
  );
  res.status(201).json(getStudentWorkspace(req.studentId!));
});

app.patch('/api/roadmap/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  const id = Number(req.params.id);
  const { status } = req.body ?? {};
  if (!['pending', 'in_progress', 'completed'].includes(status)) {
    res.status(400).json({ error: 'Invalid roadmap status.' });
    return;
  }
  const result = db
    .prepare(`UPDATE roadmap_items SET status = ? WHERE id = ? AND student_id = ?`)
    .run(status, id, req.studentId!);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Milestone not found.' });
    return;
  }
  res.json(getStudentWorkspace(req.studentId!));
});

app.delete('/api/roadmap/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  db.prepare(`DELETE FROM roadmap_items WHERE id = ? AND student_id = ?`).run(Number(req.params.id), req.studentId!);
  res.json(getStudentWorkspace(req.studentId!));
});

// Projects CRUD
app.post('/api/projects', requireAuth, (req: AuthenticatedRequest, res) => {
  const { title, description, techStack, difficulty, status, certificateNote, portfolioLink } = req.body ?? {};
  if (!title || typeof title !== 'string') {
    res.status(400).json({ error: 'Project title is required.' });
    return;
  }
  const safeStatus = ['planned', 'building', 'completed'].includes(status) ? status : 'planned';
  db.prepare(
    `INSERT INTO projects (student_id, title, description, tech_stack, difficulty, status, certificate_note, portfolio_link)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    req.studentId!,
    title.trim(),
    typeof description === 'string' ? description.trim() : '',
    typeof techStack === 'string' ? techStack.trim() : 'JavaScript, SQLite',
    typeof difficulty === 'string' ? difficulty.trim() : 'Intermediate',
    safeStatus,
    typeof certificateNote === 'string' ? certificateNote.trim() : '',
    typeof portfolioLink === 'string' ? portfolioLink.trim() : ''
  );
  res.status(201).json(getStudentWorkspace(req.studentId!));
});

app.patch('/api/projects/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare(`SELECT * FROM projects WHERE id = ? AND student_id = ?`).get(id, req.studentId!) as
    | Record<string, unknown>
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Project not found.' });
    return;
  }
  const { status, certificateNote, portfolioLink } = req.body ?? {};
  const nextStatus = ['planned', 'building', 'completed'].includes(status) ? status : String(existing.status);
  db.prepare(`UPDATE projects SET status = ?, certificate_note = ?, portfolio_link = ? WHERE id = ? AND student_id = ?`).run(
    nextStatus,
    typeof certificateNote === 'string' ? certificateNote.trim() : existing.certificate_note,
    typeof portfolioLink === 'string' ? portfolioLink.trim() : existing.portfolio_link,
    id,
    req.studentId!
  );
  res.json(getStudentWorkspace(req.studentId!));
});

app.delete('/api/projects/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  db.prepare(`DELETE FROM projects WHERE id = ? AND student_id = ?`).run(Number(req.params.id), req.studentId!);
  res.json(getStudentWorkspace(req.studentId!));
});

// Applications CRUD
app.post('/api/applications', requireAuth, (req: AuthenticatedRequest, res) => {
  const { company, role, opportunityType, status, notes } = req.body ?? {};
  if (!company || !role || typeof company !== 'string' || typeof role !== 'string') {
    res.status(400).json({ error: 'Organization and role are required.' });
    return;
  }
  const safeStatus = ['Saved', 'Applied', 'Interviewing', 'Offer'].includes(status) ? status : 'Saved';
  db.prepare(
    `INSERT INTO applications (student_id, company, role, opportunity_type, status, notes, is_sample)
     VALUES (?, ?, ?, ?, ?, ?, 0)`
  ).run(
    req.studentId!,
    company.trim(),
    role.trim(),
    typeof opportunityType === 'string' ? opportunityType.trim() : 'Internship',
    safeStatus,
    typeof notes === 'string' ? notes.trim() : ''
  );
  res.status(201).json(getStudentWorkspace(req.studentId!));
});

app.patch('/api/applications/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  const id = Number(req.params.id);
  const { status } = req.body ?? {};
  if (!['Saved', 'Applied', 'Interviewing', 'Offer'].includes(status)) {
    res.status(400).json({ error: 'Invalid status.' });
    return;
  }
  db.prepare(`UPDATE applications SET status = ? WHERE id = ? AND student_id = ?`).run(status, id, req.studentId!);
  res.json(getStudentWorkspace(req.studentId!));
});

app.delete('/api/applications/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  db.prepare(`DELETE FROM applications WHERE id = ? AND student_id = ?`).run(Number(req.params.id), req.studentId!);
  res.json(getStudentWorkspace(req.studentId!));
});

// Identity profile update
app.put('/api/identity', requireAuth, (req: AuthenticatedRequest, res) => {
  const { headline, bio, resumeText, linkedinUrl, githubUrl, portfolioUrl } = req.body ?? {};
  db.prepare(
    `UPDATE identity_profiles
     SET headline = ?, bio = ?, resume_text = ?, linkedin_url = ?, github_url = ?, portfolio_url = ?
     WHERE student_id = ?`
  ).run(
    typeof headline === 'string' ? headline.trim() : '',
    typeof bio === 'string' ? bio.trim() : '',
    typeof resumeText === 'string' ? resumeText.trim() : '',
    typeof linkedinUrl === 'string' ? linkedinUrl.trim() : '',
    typeof githubUrl === 'string' ? githubUrl.trim() : '',
    typeof portfolioUrl === 'string' ? portfolioUrl.trim() : '',
    req.studentId!
  );
  res.json(getStudentWorkspace(req.studentId!));
});

// ---- AI Endpoints (Strict Server-Side Gemini Calls, Transparent Errors) ----

function handleAiError(res: express.Response, err: unknown, context: string): void {
  console.error(`AI error (${context}):`, err);
  const message = err instanceof Error ? err.message : 'Gemini AI service is currently unavailable.';
  const status = message.includes('not configured') ? 503 : 502;
  res.status(status).json({
    error: message,
    aiAvailable: false,
    demoAvailable: true,
  });
}

app.post('/api/ai/discover', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const studentId = req.studentId!;
    const student = db.prepare(`SELECT degree, year_of_study, interests_json FROM students WHERE id = ?`).get(studentId) as {
      degree: string;
      year_of_study: string;
      interests_json: string;
    };
    const { strengthsText, workPreference, interests } = req.body ?? {};
    const interestList = Array.isArray(interests) && interests.length > 0 ? interests : JSON.parse(student.interests_json || '[]');

    const result = await runDiscoverAssessmentAI({
      degree: student.degree,
      yearOfStudy: student.year_of_study,
      interests: interestList,
      strengthsText: String(strengthsText || 'Analytical thinking and building projects'),
      workPreference: String(workPreference || 'Collaborative product engineering'),
    });

    db.prepare(
      `INSERT INTO assessments (student_id, answers_json, recommended_paths_json, strengths_json) VALUES (?, ?, ?, ?)`
    ).run(
      studentId,
      JSON.stringify({ strengthsText, workPreference, interests: interestList }),
      JSON.stringify(result.recommendedPaths ?? []),
      JSON.stringify(result.topStrengths ?? [])
    );

    res.json({ result, workspace: getStudentWorkspace(studentId) });
  } catch (err) {
    handleAiError(res, err, 'discover');
  }
});

app.post('/api/ai/roadmap', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const studentId = req.studentId!;
    const student = db.prepare(`SELECT career_goal, year_of_study FROM students WHERE id = ?`).get(studentId) as {
      career_goal: string;
      year_of_study: string;
    };
    const skills = db.prepare(`SELECT name, current_level, target_level FROM skills WHERE student_id = ?`).all(studentId) as Array<{
      name: string;
      current_level: number;
      target_level: number;
    }>;

    const result = await runRoadmapGeneratorAI({
      careerGoal: String(req.body?.careerGoal || student.career_goal),
      yearOfStudy: student.year_of_study,
      currentSkills: skills,
    });

    if (req.body?.saveToRoadmap && Array.isArray(result.milestones)) {
      const insert = db.prepare(
        `INSERT INTO roadmap_items (student_id, week_number, title, description, category, status, due_label) VALUES (?, ?, ?, ?, ?, 'pending', ?)`
      );
      for (const m of result.milestones.slice(0, 6)) {
        insert.run(
          studentId,
          Number(m.week_number) || 1,
          String(m.title || 'Weekly Goal'),
          String(m.description || ''),
          String(m.category || 'AI Plan'),
          String(m.due_label || `Week ${m.week_number || 1}`)
        );
      }
    }

    res.json({ result, workspace: getStudentWorkspace(studentId) });
  } catch (err) {
    handleAiError(res, err, 'roadmap');
  }
});

app.post('/api/ai/skill-gap', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const studentId = req.studentId!;
    const student = db.prepare(`SELECT career_goal FROM students WHERE id = ?`).get(studentId) as { career_goal: string };
    const skills = db.prepare(`SELECT name, current_level, target_level FROM skills WHERE student_id = ?`).all(studentId) as Array<{
      name: string;
      current_level: number;
      target_level: number;
    }>;

    const result = await runSkillGapAnalysisAI({
      careerGoal: String(req.body?.careerGoal || student.career_goal),
      currentSkills: skills,
    });
    res.json({ result });
  } catch (err) {
    handleAiError(res, err, 'skill-gap');
  }
});

app.post('/api/ai/projects', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const studentId = req.studentId!;
    const student = db.prepare(`SELECT career_goal, year_of_study FROM students WHERE id = ?`).get(studentId) as {
      career_goal: string;
      year_of_study: string;
    };
    const gapRows = db
      .prepare(`SELECT name FROM skills WHERE student_id = ? AND current_level < target_level`)
      .all(studentId) as Array<{ name: string }>;

    const result = await runProjectSuggestionsAI({
      careerGoal: student.career_goal,
      yearOfStudy: student.year_of_study,
      gapSkills: gapRows.map((g) => g.name),
    });
    res.json({ result });
  } catch (err) {
    handleAiError(res, err, 'projects');
  }
});

app.post('/api/ai/resume-feedback', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const studentId = req.studentId!;
    const student = db.prepare(`SELECT career_goal FROM students WHERE id = ?`).get(studentId) as { career_goal: string };
    const headline = String(req.body?.headline || '');
    const resumeText = String(req.body?.resumeText || '');
    if (resumeText.trim().length < 20) {
      res.status(400).json({ error: 'Please paste at least a short resume draft (20+ characters) for feedback.' });
      return;
    }

    const result = await runResumeFeedbackAI({
      careerGoal: student.career_goal,
      headline,
      resumeText,
    });

    const clampedScore = Math.min(100, Math.max(0, Number(result.score) || 65));
    db.prepare(
      `UPDATE identity_profiles SET headline = ?, resume_text = ?, last_ai_feedback = ?, resume_score = ? WHERE student_id = ?`
    ).run(headline, resumeText, String(result.summaryFeedback || ''), clampedScore, studentId);

    res.json({ result, workspace: getStudentWorkspace(studentId) });
  } catch (err) {
    handleAiError(res, err, 'resume-feedback');
  }
});

app.post('/api/ai/interview', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const studentId = req.studentId!;
    const student = db.prepare(`SELECT career_goal FROM students WHERE id = ?`).get(studentId) as { career_goal: string };
    const mode = req.body?.mode === 'evaluate_answer' ? 'evaluate_answer' : 'generate_question';
    const targetRole = String(req.body?.targetRole || student.career_goal);
    const question = String(req.body?.question || '');
    const userAnswer = String(req.body?.userAnswer || '');

    const result = await runInterviewPrepAI({
      mode,
      targetRole,
      question,
      userAnswer,
    });

    if (mode === 'evaluate_answer' && question && userAnswer) {
      const score = Math.min(100, Math.max(0, Number(result.score) || 70));
      db.prepare(
        `INSERT INTO interview_sessions (student_id, target_role, question, user_answer, ai_feedback, score) VALUES (?, ?, ?, ?, ?, ?)`
      ).run(studentId, targetRole, question, userAnswer, String(result.feedback || ''), score);
    }

    res.json({ result, workspace: getStudentWorkspace(studentId) });
  } catch (err) {
    handleAiError(res, err, 'interview');
  }
});

app.post('/api/ai/agent', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const studentId = req.studentId!;
    const userMessage = String(req.body?.message || '').trim();
    const contextModule = String(req.body?.contextModule || 'general');
    if (!userMessage) {
      res.status(400).json({ error: 'Message cannot be empty.' });
      return;
    }

    const ws = getStudentWorkspace(studentId);
    if (!ws) {
      res.status(404).json({ error: 'Student not found.' });
      return;
    }

    const student = ws.student as unknown as {
      name: string;
      career_goal: string;
      year_of_study: string;
      ai_memory_consent: boolean;
    };
    const connectedContext = JSON.stringify({
      careerGoal: student.career_goal,
      yearOfStudy: student.year_of_study,
      readiness: ws.readiness,
      skills: (ws.skills as Array<{ name: string; current_level: number; target_level: number }>).map(
        (s) => `${s.name} (${s.current_level}/${s.target_level})`
      ),
      pendingRoadmap: (ws.roadmap as Array<{ week_number: number; title: string; status: string }>)
        .filter((r) => r.status !== 'completed')
        .slice(0, 3),
      projects: (ws.projects as Array<{ title: string; status: string }>).map((p) => `${p.title} [${p.status}]`),
    });

    const result = await runCareerAgentAI({
      studentName: student.name,
      careerGoal: student.career_goal,
      yearOfStudy: student.year_of_study,
      memoryConsent: student.ai_memory_consent,
      connectedContext,
      history: (ws.messages as Array<{ role: string; content: string }>) || [],
      userMessage,
    });

    if (student.ai_memory_consent) {
      db.prepare(`INSERT INTO agent_messages (student_id, role, content, context_module) VALUES (?, 'user', ?, ?)`).run(
        studentId,
        userMessage,
        contextModule
      );
      db.prepare(`INSERT INTO agent_messages (student_id, role, content, context_module) VALUES (?, 'assistant', ?, ?)`).run(
        studentId,
        result.reply,
        contextModule
      );
    }

    res.json({ reply: result.reply, workspace: getStudentWorkspace(studentId) });
  } catch (err) {
    handleAiError(res, err, 'agent');
  }
});

// Clear agent chat history
app.delete('/api/agent/messages', requireAuth, (req: AuthenticatedRequest, res) => {
  db.prepare(`DELETE FROM agent_messages WHERE student_id = ?`).run(req.studentId!);
  res.json(getStudentWorkspace(req.studentId!));
});

async function startServer() {
  const PORT = Number(process.env.PORT) || 3000;
  const distDir = path.resolve(process.cwd(), 'dist');

  if (process.env.NODE_ENV === 'production' && fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CareerOS server listening on http://localhost:${PORT}`);
  });
}

startServer();
