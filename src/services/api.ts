import type { WorkspaceData } from '../types/careeros';

// Session token held strictly in memory (never localStorage or sessionStorage)
let inMemoryToken: string | null = null;

export function setAuthToken(token: string | null): void {
  inMemoryToken = token;
}

export function getAuthToken(): string | null {
  return inMemoryToken;
}

export class ApiError extends Error {
  status: number;
  demoAvailable?: boolean;

  constructor(message: string, status: number, demoAvailable?: boolean) {
    super(message);
    this.status = status;
    this.demoAvailable = demoAvailable;
  }
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };

  if (inMemoryToken) {
    headers.Authorization = `Bearer ${inMemoryToken}`;
  }

  const res = await fetch(url, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(
      data.error || `Request failed (${res.status})`,
      res.status,
      Boolean(data.demoAvailable)
    );
  }
  return data as T;
}

export const api = {
  health: () => request<{ ok: boolean; aiConfigured: boolean; database: string }>('/api/health'),

  register: async (payload: {
    name: string;
    email: string;
    password: string;
    college: string;
    degree: string;
    yearOfStudy: string;
    careerGoal: string;
  }) => {
    const res = await request<{ token: string }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setAuthToken(res.token);
    return res;
  },

  login: async (payload: { email: string; password: string }) => {
    const res = await request<{ token: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setAuthToken(res.token);
    return res;
  },

  loginDemo: async () => {
    const res = await request<{ token: string }>('/api/auth/demo', { method: 'POST' });
    setAuthToken(res.token);
    return res;
  },

  getWorkspace: () => request<WorkspaceData>('/api/workspace'),

  updateProfile: (payload: {
    name?: string;
    college?: string;
    degree?: string;
    yearOfStudy?: string;
    careerGoal?: string;
    interests?: string[];
    aiMemoryConsent?: boolean;
  }) =>
    request<WorkspaceData>('/api/student/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  addSkill: (payload: { name: string; category: string; currentLevel: number; targetLevel: number }) =>
    request<WorkspaceData>('/api/skills', { method: 'POST', body: JSON.stringify(payload) }),

  updateSkill: (id: number, payload: { currentLevel?: number; targetLevel?: number }) =>
    request<WorkspaceData>(`/api/skills/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),

  deleteSkill: (id: number) => request<WorkspaceData>(`/api/skills/${id}`, { method: 'DELETE' }),

  addRoadmapItem: (payload: {
    weekNumber: number;
    title: string;
    description: string;
    category: string;
    dueLabel: string;
  }) => request<WorkspaceData>('/api/roadmap', { method: 'POST', body: JSON.stringify(payload) }),

  updateRoadmapStatus: (id: number, status: 'pending' | 'in_progress' | 'completed') =>
    request<WorkspaceData>(`/api/roadmap/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),

  deleteRoadmapItem: (id: number) => request<WorkspaceData>(`/api/roadmap/${id}`, { method: 'DELETE' }),

  addProject: (payload: {
    title: string;
    description: string;
    techStack: string;
    difficulty: string;
    status: 'planned' | 'building' | 'completed';
    certificateNote?: string;
    portfolioLink?: string;
  }) => request<WorkspaceData>('/api/projects', { method: 'POST', body: JSON.stringify(payload) }),

  updateProject: (
    id: number,
    payload: { status?: 'planned' | 'building' | 'completed'; certificateNote?: string; portfolioLink?: string }
  ) => request<WorkspaceData>(`/api/projects/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),

  deleteProject: (id: number) => request<WorkspaceData>(`/api/projects/${id}`, { method: 'DELETE' }),

  addApplication: (payload: {
    company: string;
    role: string;
    opportunityType: string;
    status: 'Saved' | 'Applied' | 'Interviewing' | 'Offer';
    notes: string;
  }) => request<WorkspaceData>('/api/applications', { method: 'POST', body: JSON.stringify(payload) }),

  updateApplicationStatus: (id: number, status: 'Saved' | 'Applied' | 'Interviewing' | 'Offer') =>
    request<WorkspaceData>(`/api/applications/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),

  deleteApplication: (id: number) => request<WorkspaceData>(`/api/applications/${id}`, { method: 'DELETE' }),

  updateIdentity: (payload: {
    headline: string;
    bio: string;
    resumeText: string;
    linkedinUrl: string;
    githubUrl: string;
    portfolioUrl: string;
  }) => request<WorkspaceData>('/api/identity', { method: 'PUT', body: JSON.stringify(payload) }),

  aiDiscover: (payload: { strengthsText: string; workPreference: string; interests: string[] }) =>
    request<{ result: any; workspace: WorkspaceData }>('/api/ai/discover', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  aiRoadmap: (payload: { careerGoal: string; saveToRoadmap: boolean }) =>
    request<{ result: any; workspace: WorkspaceData }>('/api/ai/roadmap', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  aiSkillGap: (payload: { careerGoal: string }) =>
    request<{ result: any }>('/api/ai/skill-gap', { method: 'POST', body: JSON.stringify(payload) }),

  aiProjects: () => request<{ result: any }>('/api/ai/projects', { method: 'POST', body: JSON.stringify({}) }),

  aiResumeFeedback: (payload: { headline: string; resumeText: string }) =>
    request<{ result: any; workspace: WorkspaceData }>('/api/ai/resume-feedback', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  aiInterview: (payload: {
    mode: 'generate_question' | 'evaluate_answer';
    targetRole: string;
    question?: string;
    userAnswer?: string;
  }) => request<{ result: any; workspace: WorkspaceData }>('/api/ai/interview', { method: 'POST', body: JSON.stringify(payload) }),

  aiAgent: (payload: { message: string; contextModule: string }) =>
    request<{ reply: string; workspace: WorkspaceData }>('/api/ai/agent', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  clearAgentMessages: () => request<WorkspaceData>('/api/agent/messages', { method: 'DELETE' }),
};
