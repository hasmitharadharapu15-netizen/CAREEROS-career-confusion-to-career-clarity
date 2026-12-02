import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Briefcase,
  Compass,
  Edit3,
  FileCheck2,
  FolderGit2,
  Globe,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  Target,
  X,
} from 'lucide-react';
import { CORE_MODULES } from '../data/platformData';
import { api } from '../services/api';
import type { ModuleKey, WorkspaceData } from '../types/careeros';
import { ReadinessBreakdownChart, SkillGapRadarChart } from './Charts';
import {
  DiscoverModule,
  LearnSkillGapModule,
  ProjectsShowcaseModule,
  RoadmapModule,
} from './modules/CoreModulesA';
import {
  CareerAgentModule,
  IdentityModule,
  JobsInterviewModule,
  OpportunitiesModule,
} from './modules/CoreModulesB';

interface WorkspaceShellProps {
  workspace: WorkspaceData;
  activeModule: ModuleKey;
  demoMode: boolean;
  onSelectModule: (key: ModuleKey) => void;
  onToggleDemoMode: (val: boolean) => void;
  onWorkspaceUpdate: (ws: WorkspaceData) => void;
  onGoHome: () => void;
  onSignOut: () => void;
}

const NAV_ICONS: Record<ModuleKey, typeof LayoutDashboard> = {
  overview: LayoutDashboard,
  discover: Compass,
  roadmap: Map,
  learn: Target,
  projects: FolderGit2,
  opportunities: Globe,
  identity: FileCheck2,
  jobs: Briefcase,
  agent: Bot,
};

export function WorkspaceShell({
  workspace,
  activeModule,
  demoMode,
  onSelectModule,
  onToggleDemoMode,
  onWorkspaceUpdate,
  onGoHome,
  onSignOut,
}: WorkspaceShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const [name, setName] = useState(workspace.student.name);
  const [college, setCollege] = useState(workspace.student.college);
  const [degree, setDegree] = useState(workspace.student.degree);
  const [yearOfStudy, setYearOfStudy] = useState(workspace.student.year_of_study);
  const [careerGoal, setCareerGoal] = useState(workspace.student.career_goal);
  const [savingProfile, setSavingProfile] = useState(false);

  const { readiness, student } = workspace;
  const activeLabel =
    activeModule === 'overview'
      ? 'Student Dashboard'
      : CORE_MODULES.find((m) => m.key === activeModule)?.title || 'Module';

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const updated = await api.updateProfile({
        name,
        college,
        degree,
        yearOfStudy,
        careerGoal,
      });
      onWorkspaceUpdate(updated);
      setEditingProfile(false);
    } finally {
      setSavingProfile(false);
    }
  }

  const navItems: Array<{ key: ModuleKey; label: string; index?: string }> = [
    { key: 'overview', label: 'Dashboard' },
    ...CORE_MODULES.map((m) => ({ key: m.key as ModuleKey, label: m.title, index: m.index })),
  ];

  const learningPercent =
    readiness.totalRoadmap > 0 ? Math.round((readiness.completedRoadmap / readiness.totalRoadmap) * 100) : 0;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 lg:flex">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left Sidebar (260px desktop) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <button
            type="button"
            onClick={onGoHome}
            className="font-display text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap"
          >
            CareerOS
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation drawer"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {navItems.map((item) => {
            const Icon = NAV_ICONS[item.key];
            const active = activeModule === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  onSelectModule(item.key);
                  setSidebarOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">
                  {item.index ? `${item.index}. ` : ''}
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-4 space-y-2">
          <button
            type="button"
            onClick={onGoHome}
            className="flex w-full items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Homepage
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Contextual Workspace Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open module navigation"
              className="rounded-lg border border-slate-200 p-2 text-slate-700 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0 truncate text-sm">
              <span className="text-slate-400">Workspace / </span>
              <span className="font-bold text-slate-900">{activeLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onToggleDemoMode(!demoMode)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                demoMode
                  ? 'border-amber-300 bg-amber-50 text-amber-900'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {demoMode
                ? 'Demo Mode: Sample AI Active'
                : workspace.aiConfigured
                ? 'AI Mode: Live Gemini AI'
                : 'AI Mode: Live (Check Key)'}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl">
            {activeModule === 'overview' && (
              <div className="space-y-6">
                {/* Student Profile + Readiness Score Split */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                          {student.is_demo && !avatarFailed ? (
                            <img
                              src="/src/assets/images/student_avatar_aarav_1796196647581.jpg"
                              alt={`${student.name} student profile portrait`}
                              referrerPolicy="no-referrer"
                              onError={() => setAvatarFailed(true)}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center bg-slate-900 text-sm font-bold text-white">
                              {student.name.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="text-xs font-medium text-indigo-700">
                            One Connected Student Profile{student.is_demo ? ' · Sample Profile' : ''}
                          </p>
                          <h1 className="text-xl font-bold text-slate-900">{student.name}</h1>
                          <p className="text-xs text-slate-500">
                            {student.degree} · {student.year_of_study}
                            {student.college ? ` · ${student.college}` : ''}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setEditingProfile((v) => !v)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        {editingProfile ? 'Cancel' : 'Edit Profile'}
                      </button>
                    </div>

                    {editingProfile ? (
                      <form onSubmit={handleSaveProfile} className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-medium text-slate-700">Full Name</label>
                          <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-700">Year of Study</label>
                          <select
                            value={yearOfStudy}
                            onChange={(e) => setYearOfStudy(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm"
                          >
                            <option>1st Year</option>
                            <option>2nd Year</option>
                            <option>3rd Year</option>
                            <option>4th Year / Final</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-700">College</label>
                          <input
                            type="text"
                            value={college}
                            onChange={(e) => setCollege(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-700">Degree</label>
                          <input
                            type="text"
                            value={degree}
                            onChange={(e) => setDegree(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-medium text-slate-700">Target Career Goal</label>
                          <input
                            type="text"
                            value={careerGoal}
                            onChange={(e) => setCareerGoal(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <button
                            type="submit"
                            disabled={savingProfile}
                            className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-900"
                          >
                            {savingProfile ? 'Saving...' : 'Save Connected Profile'}
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="mt-5 space-y-4 border-t border-slate-100 pt-4">
                        <div>
                          <p className="text-xs text-slate-500">Active Career Goal</p>
                          <p className="mt-0.5 text-base font-bold text-slate-900">{student.career_goal}</p>
                        </div>

                        {/* Next Best Action Engine */}
                        <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-4">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <span className="text-xs font-semibold text-indigo-800">Next Best Action Engine</span>
                            <span className="font-mono-num text-xs font-semibold text-indigo-700">
                              {readiness.nextBestAction.impactPoints}
                            </span>
                          </div>
                          <p className="mt-1 text-sm font-bold text-slate-900">{readiness.nextBestAction.title}</p>
                          <p className="mt-1 text-xs text-slate-600">{readiness.nextBestAction.reason}</p>
                          <button
                            type="button"
                            onClick={() => onSelectModule(readiness.nextBestAction.targetModule)}
                            className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-900"
                          >
                            {readiness.nextBestAction.ctaLabel}
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Career Readiness Score (0-100) Card */}
                  <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
                    <div className="flex items-baseline justify-between">
                      <h2 className="text-base font-bold text-slate-900">Career Readiness Score</h2>
                      <span className="font-mono-num text-xs font-semibold text-indigo-700">
                        {readiness.totalScore} / 100
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      Calculated live from Skills, Roadmap, Projects, Identity & Interview prep.
                    </p>
                    <div className="mt-4">
                      <ReadinessBreakdownChart readiness={readiness} />
                    </div>
                  </div>
                </div>

                {/* 4 KPI Strip */}
                <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                  <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <p className="text-xs font-medium text-slate-500">Learning Progress</p>
                    <p className="font-mono-num mt-1 text-2xl font-bold text-slate-900">{learningPercent}%</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {readiness.completedRoadmap}/{readiness.totalRoadmap} roadmap goals
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <p className="text-xs font-medium text-slate-500">Completed Projects</p>
                    <p className="font-mono-num mt-1 text-2xl font-bold text-slate-900">
                      {readiness.completedProjects}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">{workspace.projects.length} total tracked</p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <p className="text-xs font-medium text-slate-500">Pending Tasks</p>
                    <p className="font-mono-num mt-1 text-2xl font-bold text-slate-900">{readiness.pendingTasks}</p>
                    <p className="mt-1 text-xs text-slate-500">Active weekly goals</p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <p className="text-xs font-medium text-slate-500">Detected Skill Gaps</p>
                    <p className="font-mono-num mt-1 text-2xl font-bold text-slate-900">{readiness.skillGapsCount}</p>
                    <p className="mt-1 text-xs text-slate-500">Target vs current delta</p>
                  </div>
                </div>

                {/* Skill Radar + Quick Access to All 8 Modules */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-slate-900">Smart Skill Gap Snapshot</h3>
                      <button
                        type="button"
                        onClick={() => onSelectModule('learn')}
                        className="text-xs font-semibold text-indigo-700 hover:underline"
                      >
                        Open Detector
                      </button>
                    </div>
                    <div className="mt-3">
                      <SkillGapRadarChart skills={workspace.skills} />
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
                    <h3 className="text-sm font-bold text-slate-900">Quick Access — All Eight Modules</h3>
                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {CORE_MODULES.map((mod) => {
                        const Icon = NAV_ICONS[mod.key];
                        return (
                          <button
                            key={mod.key}
                            type="button"
                            onClick={() => onSelectModule(mod.key)}
                            className="flex items-start gap-3 rounded-xl border border-slate-200 p-3.5 text-left hover:border-indigo-300 hover:bg-slate-50 transition-colors"
                          >
                            <Icon className="mt-0.5 h-4 w-4 shrink-0 text-indigo-700" />
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-slate-900">
                                {mod.index}. {mod.title}
                              </p>
                              <p className="mt-0.5 truncate text-xs text-slate-500">{mod.outcome}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeModule === 'discover' && (
              <DiscoverModule
                workspace={workspace}
                demoMode={demoMode}
                onWorkspaceUpdate={onWorkspaceUpdate}
                onEnableDemoMode={() => onToggleDemoMode(true)}
              />
            )}
            {activeModule === 'roadmap' && (
              <RoadmapModule
                workspace={workspace}
                demoMode={demoMode}
                onWorkspaceUpdate={onWorkspaceUpdate}
                onEnableDemoMode={() => onToggleDemoMode(true)}
              />
            )}
            {activeModule === 'learn' && (
              <LearnSkillGapModule
                workspace={workspace}
                demoMode={demoMode}
                onWorkspaceUpdate={onWorkspaceUpdate}
                onEnableDemoMode={() => onToggleDemoMode(true)}
              />
            )}
            {activeModule === 'projects' && (
              <ProjectsShowcaseModule
                workspace={workspace}
                demoMode={demoMode}
                onWorkspaceUpdate={onWorkspaceUpdate}
                onEnableDemoMode={() => onToggleDemoMode(true)}
              />
            )}
            {activeModule === 'opportunities' && (
              <OpportunitiesModule
                workspace={workspace}
                demoMode={demoMode}
                onWorkspaceUpdate={onWorkspaceUpdate}
                onEnableDemoMode={() => onToggleDemoMode(true)}
              />
            )}
            {activeModule === 'identity' && (
              <IdentityModule
                workspace={workspace}
                demoMode={demoMode}
                onWorkspaceUpdate={onWorkspaceUpdate}
                onEnableDemoMode={() => onToggleDemoMode(true)}
              />
            )}
            {activeModule === 'jobs' && (
              <JobsInterviewModule
                workspace={workspace}
                demoMode={demoMode}
                onWorkspaceUpdate={onWorkspaceUpdate}
                onEnableDemoMode={() => onToggleDemoMode(true)}
              />
            )}
            {activeModule === 'agent' && (
              <CareerAgentModule
                workspace={workspace}
                demoMode={demoMode}
                onWorkspaceUpdate={onWorkspaceUpdate}
                onEnableDemoMode={() => onToggleDemoMode(true)}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
