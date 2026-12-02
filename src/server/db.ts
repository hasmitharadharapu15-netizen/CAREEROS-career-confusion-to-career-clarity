import Database from 'better-sqlite3';
import crypto from 'node:crypto';
import path from 'node:path';

const dbPath = path.resolve(process.cwd(), 'careeros.db');
export const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      college TEXT NOT NULL DEFAULT '',
      degree TEXT NOT NULL DEFAULT 'B.Tech Computer Science',
      year_of_study TEXT NOT NULL DEFAULT '2nd Year',
      career_goal TEXT NOT NULL DEFAULT 'Full-Stack AI Engineer',
      interests_json TEXT NOT NULL DEFAULT '["Web Systems","Applied AI","Product Engineering"]',
      ai_memory_consent INTEGER NOT NULL DEFAULT 1,
      is_demo INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS skills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      current_level INTEGER NOT NULL DEFAULT 1,
      target_level INTEGER NOT NULL DEFAULT 4,
      status TEXT NOT NULL DEFAULT 'in_progress',
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS roadmap_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      week_number INTEGER NOT NULL DEFAULT 1,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Core Skill',
      status TEXT NOT NULL DEFAULT 'pending',
      due_label TEXT NOT NULL DEFAULT 'This Week',
      FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      tech_stack TEXT NOT NULL,
      difficulty TEXT NOT NULL DEFAULT 'Intermediate',
      status TEXT NOT NULL DEFAULT 'planned',
      certificate_note TEXT NOT NULL DEFAULT '',
      portfolio_link TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      company TEXT NOT NULL,
      role TEXT NOT NULL,
      opportunity_type TEXT NOT NULL DEFAULT 'Internship',
      status TEXT NOT NULL DEFAULT 'Saved',
      notes TEXT NOT NULL DEFAULT '',
      is_sample INTEGER NOT NULL DEFAULT 1,
      applied_date TEXT NOT NULL DEFAULT (date('now')),
      FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS identity_profiles (
      student_id INTEGER PRIMARY KEY,
      headline TEXT NOT NULL DEFAULT '',
      bio TEXT NOT NULL DEFAULT '',
      resume_text TEXT NOT NULL DEFAULT '',
      linkedin_url TEXT NOT NULL DEFAULT '',
      github_url TEXT NOT NULL DEFAULT '',
      portfolio_url TEXT NOT NULL DEFAULT '',
      last_ai_feedback TEXT NOT NULL DEFAULT '',
      resume_score INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS assessments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      answers_json TEXT NOT NULL,
      recommended_paths_json TEXT NOT NULL,
      strengths_json TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS interview_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      target_role TEXT NOT NULL,
      question TEXT NOT NULL,
      user_answer TEXT NOT NULL,
      ai_feedback TEXT NOT NULL,
      score INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS agent_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      context_module TEXT NOT NULL DEFAULT 'general',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
    );
  `);

  seedDemoStudentIfNeeded();
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, 'hex');
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

export function seedStudentStarterData(studentId: number, careerGoal: string, isDemo = false): void {
  const insertSkill = db.prepare(
    `INSERT INTO skills (student_id, name, category, current_level, target_level, status) VALUES (?, ?, ?, ?, ?, ?)`
  );
  const starterSkills = isDemo
    ? [
        ['JavaScript & TypeScript', 'Core Engineering', 4, 5, 'acquired'],
        ['React & UI Architecture', 'Frontend', 4, 5, 'acquired'],
        ['Python & Flask / REST APIs', 'Backend', 3, 5, 'in_progress'],
        ['SQL & Relational Modeling', 'Data & Storage', 3, 4, 'in_progress'],
        ['LLM Integration & Prompt Design', 'Applied AI', 2, 4, 'gap'],
        ['System Design & Testing', 'Architecture', 2, 4, 'gap'],
      ]
    : [
        ['Core Programming Fundamentals', 'Core Engineering', 2, 4, 'in_progress'],
        ['Data Structures & Problem Solving', 'Foundations', 2, 4, 'in_progress'],
        ['Git & Collaborative Workflows', 'Tooling', 2, 4, 'in_progress'],
        ['Database Design (SQL)', 'Data & Storage', 1, 4, 'gap'],
        ['Applied AI & API Integration', 'Applied AI', 1, 4, 'gap'],
        ['Technical Communication', 'Identity', 2, 4, 'in_progress'],
      ];
  for (const s of starterSkills) {
    insertSkill.run(studentId, s[0], s[1], s[2], s[3], s[4]);
  }

  const insertRoadmap = db.prepare(
    `INSERT INTO roadmap_items (student_id, week_number, title, description, category, status, due_label) VALUES (?, ?, ?, ?, ?, ?, ?)`
  );
  const starterRoadmap = isDemo
    ? [
        [1, 'Finalize Career Goal & Core Stack', 'Map target skills for Full-Stack AI Engineer roles and audit current coursework.', 'Discovery', 'completed', 'Week 1'],
        [2, 'Build SQLite-Backed REST API', 'Implement parameterized CRUD endpoints with clean validation and authentication.', 'Backend', 'completed', 'Week 2'],
        [3, 'Ship Interactive Data Dashboard', 'Visualize student progress metrics with Chart.js and accessible color contrast.', 'Frontend', 'completed', 'Week 3'],
        [4, 'Close Applied AI Skill Gap', 'Integrate structured JSON generation and clear fallback handling on the backend.', 'Applied AI', 'in_progress', 'Week 4 (Current)'],
        [5, 'Publish Portfolio Case Study', 'Document architecture decisions, trade-offs, and live demo screenshots.', 'Showcase', 'pending', 'Week 5'],
        [6, 'Complete 3 Technical Mock Interviews', 'Practice explaining projects clearly using STAR and system-design breakdowns.', 'Interview Prep', 'pending', 'Week 6'],
      ]
    : [
        [1, `Explore ${careerGoal} Foundations`, `Review core responsibilities, daily workflows, and starter projects for ${careerGoal}.`, 'Discovery', 'in_progress', 'Week 1'],
        [2, 'Audit Current vs Target Skills', 'Use the Smart Skill Gap Detector to benchmark your baseline competencies.', 'Skills', 'pending', 'Week 2'],
        [3, 'Build Mini Starter Project', 'Apply one core concept in a small, working software prototype.', 'Project', 'pending', 'Week 3'],
        [4, 'Draft Student Resume & LinkedIn Headline', 'Translate coursework and mini-projects into measurable action bullets.', 'Identity', 'pending', 'Week 4'],
      ];
  for (const r of starterRoadmap) {
    insertRoadmap.run(studentId, r[0], r[1], r[2], r[3], r[4], r[5]);
  }

  const insertProject = db.prepare(
    `INSERT INTO projects (student_id, title, description, tech_stack, difficulty, status, certificate_note, portfolio_link) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );
  if (isDemo) {
    insertProject.run(
      studentId,
      'Campus Study Group Scheduler',
      'Full-stack study room matching app built for first-year students with conflict detection and calendar exports.',
      'React, Express, SQLite, Tailwind CSS',
      'Intermediate',
      'completed',
      'National Buildathon Finalist Certificate (2026)',
      'https://github.com/sample-student/campus-scheduler'
    );
    insertProject.run(
      studentId,
      'Skill-Gap & Syllabus Mapper',
      'Maps university course syllabi against entry-level engineering job descriptions to highlight practical gaps.',
      'TypeScript, Chart.js, Gemini API',
      'Intermediate',
      'building',
      '',
      ''
    );
    insertProject.run(
      studentId,
      'Automated Unit Test Explainer',
      'CLI and web tool that explains failing unit tests in plain language for beginner programmers.',
      'Python, SQLite, REST API',
      'Starter',
      'planned',
      '',
      ''
    );
  } else {
    insertProject.run(
      studentId,
      `Starter ${careerGoal} Tracker`,
      'A focused, documented starter project designed to demonstrate problem-solving and clean code structure.',
      'HTML, CSS, JavaScript, SQLite',
      'Starter',
      'planned',
      '',
      ''
    );
  }

  const insertIdentity = db.prepare(
    `INSERT OR IGNORE INTO identity_profiles (student_id, headline, bio, resume_text, linkedin_url, github_url, portfolio_url, last_ai_feedback, resume_score) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  if (isDemo) {
    insertIdentity.run(
      studentId,
      '2nd-Year CS Undergraduate · Building Full-Stack & Applied AI Student Tools',
      'Computer Science sophomore focused on turning fragmented student workflows into clean, reliable software. Experienced with React, TypeScript, SQLite, and REST APIs.',
      'ANANYA SHARMA\nB.Tech Computer Science (2025–2029) · National Institute of Technology\n\nPROJECTS\n• Campus Study Group Scheduler — Built conflict-free scheduling API in SQLite & Express used by 45 peer testers; reduced setup time by 40%.\n• Skill-Gap & Syllabus Mapper — Implemented Chart.js radar visualizations comparing coursework against target engineering competencies.\n\nSKILLS\nJavaScript, TypeScript, React, Python, SQLite, Git, REST APIs',
      'https://linkedin.com/in/sample-ananya-sharma',
      'https://github.com/sample-ananya-sharma',
      'https://ananya-sample-portfolio.example.edu',
      'Strong project impact phrasing on Campus Study Group Scheduler. Add measurable test coverage or latency metrics and expand your Applied AI integration summary.',
      74
    );
  } else {
    insertIdentity.run(
      studentId,
      `${careerGoal} Aspirant · Undergraduate Student`,
      'Building foundational technical skills, practical projects, and clear career direction.',
      '',
      '',
      '',
      '',
      '',
      35
    );
  }

  const insertApp = db.prepare(
    `INSERT INTO applications (student_id, company, role, opportunity_type, status, notes, is_sample, applied_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );
  if (isDemo) {
    insertApp.run(
      studentId,
      'Sample Tech Studio (Demo)',
      'Summer Software Engineering Intern',
      'Internship',
      'Interviewing',
      'Sample demonstration entry for tracking interview prep stages.',
      1,
      '2026-11-18'
    );
    insertApp.run(
      studentId,
      'Campus AI Innovation Hackathon (Demo)',
      'Student Builder Track',
      'Hackathon',
      'Applied',
      'Sample demonstration entry — team prototype submission.',
      1,
      '2026-11-24'
    );
  }

  if (isDemo) {
    db.prepare(
      `INSERT INTO interview_sessions (student_id, target_role, question, user_answer, ai_feedback, score) VALUES (?, ?, ?, ?, ?, ?)`
    ).run(
      studentId,
      'Full-Stack AI Engineer Intern',
      'Describe a technical challenge you faced while building a project and how you resolved it.',
      'In my Campus Study Group Scheduler, overlapping time slots caused duplicate bookings. I added normalized time-range checks in SQLite transactions and clear conflict feedback in the UI.',
      'Clear problem statement and concrete technical fix (SQLite transactions). To score higher, quantify the scale or test cases you wrote to verify edge cases.',
      78
    );

    db.prepare(
      `INSERT INTO agent_messages (student_id, role, content, context_module) VALUES (?, ?, ?, ?)`
    ).run(
      studentId,
      'assistant',
      'Welcome back, Ananya! Your Career Readiness Score is currently 71/100. You have completed 3 of 6 roadmap milestones and your highest-impact gap is LLM Integration & Prompt Design. Would you like to generate a mini project to close that gap or review your Week 4 milestone?',
      'dashboard'
    );
  }
}

function seedDemoStudentIfNeeded(): void {
  const existing = db.prepare(`SELECT id FROM students WHERE email = ?`).get('ananya.demo@careeros.edu') as
    | { id: number }
    | undefined;
  if (existing) return;

  // Deterministic demo credentials only used internally for the 1-click "Try Demo Workspace" endpoint
  const demoPass = crypto.randomBytes(24).toString('hex');
  const info = db
    .prepare(
      `INSERT INTO students (name, email, password_hash, college, degree, year_of_study, career_goal, interests_json, ai_memory_consent, is_demo)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      'Ananya Sharma',
      'ananya.demo@careeros.edu',
      hashPassword(demoPass),
      'National Institute of Technology',
      'B.Tech Computer Science',
      '2nd Year',
      'Full-Stack AI Engineer',
      JSON.stringify(['Full-Stack Web', 'Applied AI', 'Developer Tools', 'EdTech']),
      1,
      1
    );

  seedStudentStarterData(Number(info.lastInsertRowid), 'Full-Stack AI Engineer', true);
}

export interface ReadinessBreakdown {
  totalScore: number;
  skillsScore: number; // max 25
  roadmapScore: number; // max 20
  projectsScore: number; // max 25
  identityScore: number; // max 15
  interviewScore: number; // max 15
  completedProjects: number;
  pendingTasks: number;
  completedRoadmap: number;
  totalRoadmap: number;
  skillGapsCount: number;
  nextBestAction: {
    title: string;
    reason: string;
    targetModule: string;
    ctaLabel: string;
    impactPoints: string;
  };
}

export function computeStudentReadiness(studentId: number): ReadinessBreakdown {
  const skills = db
    .prepare(`SELECT current_level, target_level, status FROM skills WHERE student_id = ?`)
    .all(studentId) as Array<{ current_level: number; target_level: number; status: string }>;

  const roadmap = db
    .prepare(`SELECT title, status, week_number FROM roadmap_items WHERE student_id = ? ORDER BY week_number ASC`)
    .all(studentId) as Array<{ title: string; status: string; week_number: number }>;

  const projects = db
    .prepare(`SELECT status FROM projects WHERE student_id = ?`)
    .all(studentId) as Array<{ status: string }>;

  const identity = db
    .prepare(`SELECT resume_score, headline, resume_text FROM identity_profiles WHERE student_id = ?`)
    .get(studentId) as { resume_score: number; headline: string; resume_text: string } | undefined;

  const interviews = db
    .prepare(`SELECT score FROM interview_sessions WHERE student_id = ?`)
    .all(studentId) as Array<{ score: number }>;

  // 1. Skills (25)
  let skillsScore = 0;
  let skillGapsCount = 0;
  if (skills.length > 0) {
    const ratioSum = skills.reduce((acc, s) => {
      if (s.status === 'gap' || s.current_level < s.target_level - 1) skillGapsCount++;
      const target = Math.max(1, s.target_level);
      return acc + Math.min(1, s.current_level / target);
    }, 0);
    skillsScore = Math.round((ratioSum / skills.length) * 25);
  }

  // 2. Roadmap (20)
  const completedRoadmap = roadmap.filter((r) => r.status === 'completed').length;
  const totalRoadmap = roadmap.length;
  const pendingTasks = roadmap.filter((r) => r.status !== 'completed').length;
  const roadmapScore = totalRoadmap > 0 ? Math.round((completedRoadmap / totalRoadmap) * 20) : 0;

  // 3. Projects (25)
  const completedProjects = projects.filter((p) => p.status === 'completed').length;
  const buildingProjects = projects.filter((p) => p.status === 'building').length;
  const projectsScore = Math.min(25, completedProjects * 12 + buildingProjects * 6);

  // 4. Identity (15)
  const rawResume = identity?.resume_score ?? 0;
  const identityScore = Math.min(15, Math.round((rawResume / 100) * 15));

  // 5. Interview & Applications (15)
  const bestInterview = interviews.length > 0 ? Math.max(...interviews.map((i) => i.score)) : 0;
  const interviewCountBonus = Math.min(3, interviews.length) * 2;
  const interviewScore = Math.min(15, Math.round((bestInterview / 100) * 9) + interviewCountBonus);

  const totalScore = Math.min(100, skillsScore + roadmapScore + projectsScore + identityScore + interviewScore);

  // Next Best Action Engine (deterministic prioritization of weakest high-leverage pillar)
  let nextBestAction = {
    title: 'Complete your next weekly roadmap milestone',
    reason: 'Consistent weekly progress is the fastest way to build momentum toward your target role.',
    targetModule: 'roadmap',
    ctaLabel: 'Open Roadmap',
    impactPoints: '+5 pts readiness',
  };

  if (completedProjects === 0) {
    nextBestAction = {
      title: 'Start or complete your first practical portfolio project',
      reason: 'Practical project proof carries 25% of your Career Readiness Score and differentiates you from peers.',
      targetModule: 'projects',
      ctaLabel: 'Build & Showcase',
      impactPoints: '+12 pts readiness',
    };
  } else if (skillGapsCount > 0 && skillsScore < 18) {
    nextBestAction = {
      title: `Close ${skillGapsCount} detected skill gap${skillGapsCount > 1 ? 's' : ''} for your target role`,
      reason: 'Your Smart Skill Gap Detector identified competencies below target role expectations.',
      targetModule: 'learn',
      ctaLabel: 'Analyze Skill Gaps',
      impactPoints: '+6 pts readiness',
    };
  } else if (!identity?.resume_text || rawResume < 75) {
    nextBestAction = {
      title: 'Run AI Resume & LinkedIn Identity Review',
      reason: 'Tightening your resume bullets and headline boosts recruiter clarity immediately.',
      targetModule: 'identity',
      ctaLabel: 'Improve Identity',
      impactPoints: '+5 pts readiness',
    };
  } else if (interviews.length < 2) {
    nextBestAction = {
      title: 'Complete a role-specific AI mock interview',
      reason: 'Practicing structured answers raises your interview readiness score and confidence.',
      targetModule: 'jobs',
      ctaLabel: 'Practice Interview',
      impactPoints: '+6 pts readiness',
    };
  } else {
    const nextMilestone = roadmap.find((r) => r.status !== 'completed');
    if (nextMilestone) {
      nextBestAction = {
        title: `Finish Week ${nextMilestone.week_number}: ${nextMilestone.title}`,
        reason: 'Advancing your current roadmap milestone keeps your readiness trajectory on pace.',
        targetModule: 'roadmap',
        ctaLabel: 'Update Roadmap',
        impactPoints: '+4 pts readiness',
      };
    }
  }

  return {
    totalScore,
    skillsScore,
    roadmapScore,
    projectsScore,
    identityScore,
    interviewScore,
    completedProjects,
    pendingTasks,
    completedRoadmap,
    totalRoadmap,
    skillGapsCount,
    nextBestAction,
  };
}
