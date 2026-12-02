export type ModuleKey =
  | 'overview'
  | 'discover'
  | 'roadmap'
  | 'learn'
  | 'projects'
  | 'opportunities'
  | 'identity'
  | 'jobs'
  | 'agent';

export interface StudentProfile {
  id: number;
  name: string;
  email: string;
  college: string;
  degree: string;
  year_of_study: string;
  career_goal: string;
  interests: string[];
  ai_memory_consent: boolean;
  is_demo: boolean;
  created_at: string;
}

export interface ReadinessBreakdown {
  totalScore: number;
  skillsScore: number;
  roadmapScore: number;
  projectsScore: number;
  identityScore: number;
  interviewScore: number;
  completedProjects: number;
  pendingTasks: number;
  completedRoadmap: number;
  totalRoadmap: number;
  skillGapsCount: number;
  nextBestAction: {
    title: string;
    reason: string;
    targetModule: ModuleKey;
    ctaLabel: string;
    impactPoints: string;
  };
}

export interface SkillItem {
  id: number;
  student_id: number;
  name: string;
  category: string;
  current_level: number;
  target_level: number;
  status: 'acquired' | 'in_progress' | 'gap';
  updated_at: string;
}

export interface RoadmapItem {
  id: number;
  student_id: number;
  week_number: number;
  title: string;
  description: string;
  category: string;
  status: 'completed' | 'in_progress' | 'pending';
  due_label: string;
}

export interface ProjectItem {
  id: number;
  student_id: number;
  title: string;
  description: string;
  tech_stack: string;
  difficulty: string;
  status: 'completed' | 'building' | 'planned';
  certificate_note: string;
  portfolio_link: string;
  created_at: string;
}

export interface ApplicationItem {
  id: number;
  student_id: number;
  company: string;
  role: string;
  opportunity_type: string;
  status: 'Saved' | 'Applied' | 'Interviewing' | 'Offer';
  notes: string;
  is_sample: number;
  applied_date: string;
}

export interface IdentityProfile {
  student_id: number;
  headline: string;
  bio: string;
  resume_text: string;
  linkedin_url: string;
  github_url: string;
  portfolio_url: string;
  last_ai_feedback: string;
  resume_score: number;
}

export interface AssessmentRecord {
  id: number;
  answers: Record<string, unknown>;
  recommendedPaths: Array<{
    roleTitle: string;
    matchScore: number;
    whyItFits: string;
    starterSkills: string[];
  }>;
  strengths: string[];
  created_at: string;
}

export interface InterviewSession {
  id: number;
  target_role: string;
  question: string;
  user_answer: string;
  ai_feedback: string;
  score: number;
  created_at: string;
}

export interface AgentMessage {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  context_module: string;
  created_at: string;
}

export interface WorkspaceData {
  student: StudentProfile;
  readiness: ReadinessBreakdown;
  skills: SkillItem[];
  roadmap: RoadmapItem[];
  projects: ProjectItem[];
  applications: ApplicationItem[];
  identity: IdentityProfile;
  assessments: AssessmentRecord[];
  interviews: InterviewSession[];
  messages: AgentMessage[];
  aiConfigured: boolean;
}
