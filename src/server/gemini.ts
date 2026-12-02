import { GoogleGenAI, Type } from '@google/genai';

export const GEMINI_MODEL = 'gemini-4-hydrogen';

export function hasGeminiKey(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== 'MY_GEMINI_API_KEY');
}

function getAiClient(): GoogleGenAI {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey: key,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export async function runDiscoverAssessmentAI(input: {
  degree: string;
  yearOfStudy: string;
  interests: string[];
  strengthsText: string;
  workPreference: string;
}) {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: `Analyze this undergraduate student's career profile and recommend 3 clear, realistic career paths.\nStudent Profile: ${JSON.stringify(input)}`,
    config: {
      systemInstruction:
        'You are CareerOS Discover, an academic and early-career advisor. Give practical, encouraging, concrete recommendations tailored to college students starting as early as Year 1. Avoid vague buzzwords.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          topStrengths: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          earlyCareerTip: { type: Type.STRING },
          recommendedPaths: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                roleTitle: { type: Type.STRING },
                matchScore: { type: Type.INTEGER },
                whyItFits: { type: Type.STRING },
                starterSkills: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
            },
          },
        },
      },
    },
  });
  return JSON.parse((response.text ?? '{}').trim());
}

export async function runRoadmapGeneratorAI(input: {
  careerGoal: string;
  yearOfStudy: string;
  currentSkills: Array<{ name: string; current_level: number; target_level: number }>;
}) {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: `Create a practical 6-week personalized career roadmap for a ${input.yearOfStudy} student targeting "${input.careerGoal}". Current skills: ${JSON.stringify(input.currentSkills)}`,
    config: {
      systemInstruction:
        'You are CareerOS Roadmap Planner. Generate 6 concrete, student-achievable weekly milestones combining skill study, small projects, and portfolio milestones.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          overview: { type: Type.STRING },
          milestones: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                week_number: { type: Type.INTEGER },
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                category: { type: Type.STRING },
                due_label: { type: Type.STRING },
              },
            },
          },
        },
      },
    },
  });
  return JSON.parse((response.text ?? '{}').trim());
}

export async function runSkillGapAnalysisAI(input: {
  careerGoal: string;
  currentSkills: Array<{ name: string; current_level: number; target_level: number }>;
}) {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: `Compare this student's current skill levels (1-5 scale) against entry-level requirements for "${input.careerGoal}". Skills: ${JSON.stringify(input.currentSkills)}`,
    config: {
      systemInstruction:
        'You are the CareerOS Smart Skill Gap Detector. Identify critical gaps, explain why each matters in real internships/jobs, and recommend free/student-friendly learning topics.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          readinessSummary: { type: Type.STRING },
          priorityGaps: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                skillName: { type: Type.STRING },
                currentLevel: { type: Type.INTEGER },
                requiredLevel: { type: Type.INTEGER },
                whyItMatters: { type: Type.STRING },
                recommendedResourceTopic: { type: Type.STRING },
                practiceTask: { type: Type.STRING },
              },
            },
          },
        },
      },
    },
  });
  return JSON.parse((response.text ?? '{}').trim());
}

export async function runProjectSuggestionsAI(input: {
  careerGoal: string;
  yearOfStudy: string;
  gapSkills: string[];
}) {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: `Suggest 3 practical, portfolio-worthy software or domain projects for a ${input.yearOfStudy} student aiming for "${input.careerGoal}" who needs to practice: ${input.gapSkills.join(', ')}.`,
    config: {
      systemInstruction:
        'You are CareerOS Project-Based Learning Coach. Suggest realistic student projects buildable in 1-3 weeks that prove skills to internship recruiters.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          projects: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                tech_stack: { type: Type.STRING },
                difficulty: { type: Type.STRING },
                resumeBulletPreview: { type: Type.STRING },
              },
            },
          },
        },
      },
    },
  });
  return JSON.parse((response.text ?? '{}').trim());
}

export async function runResumeFeedbackAI(input: {
  careerGoal: string;
  headline: string;
  resumeText: string;
}) {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: `Evaluate this student's LinkedIn headline and resume text for the target role "${input.careerGoal}".\nHeadline: ${input.headline}\nResume:\n${input.resumeText}`,
    config: {
      systemInstruction:
        'You are CareerOS Professional Identity Advisor. Score the resume honestly from 0 to 100, point out concrete strengths, flag missing metrics or clarity gaps, and provide an improved LinkedIn headline and 3 rewritten action bullets.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.INTEGER },
          summaryFeedback: { type: Type.STRING },
          improvedHeadline: { type: Type.STRING },
          rewrittenBullets: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          checklist: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
      },
    },
  });
  return JSON.parse((response.text ?? '{}').trim());
}

export async function runInterviewPrepAI(input: {
  mode: 'generate_question' | 'evaluate_answer';
  targetRole: string;
  question?: string;
  userAnswer?: string;
}) {
  const ai = getAiClient();
  const prompt =
    input.mode === 'generate_question'
      ? `Generate one realistic entry-level / internship interview question for "${input.targetRole}" along with what interviewers look for.`
      : `Evaluate this student's interview answer for "${input.targetRole}".\nQuestion: ${input.question}\nStudent Answer: ${input.userAnswer}`;

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: prompt,
    config: {
      systemInstruction:
        'You are CareerOS Mock Interview Coach. Provide constructive, student-friendly interview coaching with clear scoring (0-100) and specific tips.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          rubricHints: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          feedback: { type: Type.STRING },
          score: { type: Type.INTEGER },
          sampleImprovedAnswer: { type: Type.STRING },
        },
      },
    },
  });
  return JSON.parse((response.text ?? '{}').trim());
}

export async function runCareerAgentAI(input: {
  studentName: string;
  careerGoal: string;
  yearOfStudy: string;
  memoryConsent: boolean;
  connectedContext: string;
  history: Array<{ role: string; content: string }>;
  userMessage: string;
}) {
  const ai = getAiClient();
  const historyTranscript = input.history
    .slice(-8)
    .map((m) => `${m.role === 'user' ? 'Student' : 'CareerOS Agent'}: ${m.content}`)
    .join('\n');

  const prompt = input.memoryConsent
    ? `Connected Student Profile & Progress:\n${input.connectedContext}\n\nRecent Conversation:\n${historyTranscript}\n\nStudent Question: ${input.userMessage}`
    : `Student has disabled persistent progress memory for this chat. Basic context: ${input.yearOfStudy} student interested in ${input.careerGoal}.\n\nStudent Question: ${input.userMessage}`;

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: prompt,
    config: {
      systemInstruction: `You are the CareerOS AI Career Agent assisting ${input.studentName}. Connect your advice across CareerOS's 8 modules (Discover, Roadmap, Learn & Upskill, Build & Showcase, Opportunities, Professional Identity, Internships & Jobs, AI Career Agent). Be concise, actionable, honest, and encouraging. Never invent fake job openings.`,
    },
  });

  return {
    reply: (response.text ?? 'I could not generate a response right now.').trim(),
  };
}
