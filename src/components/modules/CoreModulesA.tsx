import { useState } from 'react';
import { CheckCircle2, Circle, Clock, Plus, Sparkles, Trash2 } from 'lucide-react';
import { DEMO_AI_SAMPLES } from '../../data/platformData';
import { api, ApiError } from '../../services/api';
import type { WorkspaceData } from '../../types/careeros';
import { RoadmapProgressBarChart, SkillGapRadarChart } from '../Charts';

interface ModuleProps {
  workspace: WorkspaceData;
  demoMode: boolean;
  onWorkspaceUpdate: (ws: WorkspaceData) => void;
  onEnableDemoMode: () => void;
}

const INTEREST_OPTIONS = [
  'Full-Stack Web',
  'Applied AI & ML',
  'Data & Analytics',
  'Cloud & DevOps',
  'UI/UX Engineering',
  'Cybersecurity',
  'Mobile Apps',
  'Product Management',
];

export function DiscoverModule({ workspace, demoMode, onWorkspaceUpdate, onEnableDemoMode }: ModuleProps) {
  const [selectedInterests, setSelectedInterests] = useState<string[]>(workspace.student.interests || []);
  const [strengthsText, setStrengthsText] = useState('Breaking complex problems into small steps and building clean interfaces');
  const [workPreference, setWorkPreference] = useState('Building user-facing software products in collaborative teams');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [latestResult, setLatestResult] = useState<any>(
    workspace.assessments[0]
      ? {
          summary: 'Most recent saved assessment from your CareerOS profile.',
          topStrengths: workspace.assessments[0].strengths,
          recommendedPaths: workspace.assessments[0].recommendedPaths,
          earlyCareerTip: 'Update your career goal below to automatically align your Roadmap and Skill Gap Detector.',
        }
      : null
  );
  const [isDemoOutput, setIsDemoOutput] = useState(false);
  const [goalSavedMsg, setGoalSavedMsg] = useState('');

  function toggleInterest(item: string) {
    setSelectedInterests((prev) => (prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]));
  }

  async function runAssessment(forceDemo = false) {
    setError('');
    setGoalSavedMsg('');
    if (demoMode || forceDemo) {
      setLatestResult(DEMO_AI_SAMPLES.discover);
      setIsDemoOutput(true);
      return;
    }
    setLoading(true);
    try {
      const res = await api.aiDiscover({
        interests: selectedInterests,
        strengthsText,
        workPreference,
      });
      setLatestResult(res.result);
      setIsDemoOutput(false);
      onWorkspaceUpdate(res.workspace);
    } catch (err) {
      if (err instanceof ApiError && err.demoAvailable) {
        setError(`${err.message} You can switch to Demo Mode below to inspect sample assessment output.`);
      } else {
        setError(err instanceof Error ? err.message : 'Could not run discovery assessment.');
      }
    } finally {
      setLoading(false);
    }
  }

  async function setAsGoal(roleTitle: string) {
    const updated = await api.updateProfile({
      careerGoal: roleTitle,
      interests: selectedInterests,
    });
    onWorkspaceUpdate(updated);
    setGoalSavedMsg(`Career goal updated to "${roleTitle}". Your connected Roadmap & Skill Gap benchmarks are now aligned.`);
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900">01. Discover — AI Career Assessment</h2>
            <p className="mt-1 text-sm text-slate-600">
              Identify your strengths, interests, and 3 realistic target career paths tailored to {workspace.student.year_of_study}.
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500">
            Current Goal: <strong className="text-slate-900">{workspace.student.career_goal}</strong>
          </span>
        </div>

        <div className="mt-6 space-y-5">
          <div>
            <label className="block text-xs font-semibold text-slate-700">Select Areas That Curiously Interest You</label>
            <div className="mt-2 flex flex-wrap gap-2">
              {INTEREST_OPTIONS.map((item) => {
                const active = selectedInterests.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleInterest(item)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Your Natural Strengths & Enjoyed Tasks</label>
              <textarea
                rows={3}
                value={strengthsText}
                onChange={(e) => setStrengthsText(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Preferred Work Style</label>
              <textarea
                rows={3}
                value={workPreference}
                onChange={(e) => setWorkPreference(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
              <span>{error}</span>
              <button
                type="button"
                onClick={() => {
                  onEnableDemoMode();
                  runAssessment(true);
                }}
                className="rounded-md bg-amber-900 px-3 py-1.5 font-semibold text-white hover:bg-amber-950"
              >
                Run Demo Sample
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => runAssessment(false)}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-900 transition-colors disabled:opacity-60"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {loading ? 'Analyzing Profile with Gemini AI...' : 'Run Career Discovery Assessment'}
            </button>
          </div>
        </div>
      </div>

      {goalSavedMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
          {goalSavedMsg}
        </div>
      )}

      {latestResult && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <h3 className="text-base font-bold text-slate-900">Recommended Career Paths</h3>
            {isDemoOutput && (
              <span className="text-xs font-semibold text-amber-700">Demo Mode · Offline Sample Output</span>
            )}
          </div>
          <p className="text-sm leading-relaxed text-slate-700">{latestResult.summary}</p>
          {latestResult.earlyCareerTip && (
            <p className="rounded-lg bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700">
              <strong className="text-slate-900">Early-Career Guidance:</strong> {latestResult.earlyCareerTip}
            </p>
          )}

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {(latestResult.recommendedPaths || []).map((path: any) => (
              <div key={path.roleTitle} className="flex flex-col justify-between rounded-xl border border-slate-200 p-5">
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h4 className="text-base font-bold text-slate-900">{path.roleTitle}</h4>
                    <span className="font-mono-num text-xs font-bold text-indigo-700">{path.matchScore}% match</span>
                  </div>
                  <p className="mt-2 text-sm text-slate-600">{path.whyItFits}</p>
                  <p className="mt-3 text-xs text-slate-500">
                    Starter skills: {(path.starterSkills || []).join(' · ')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAsGoal(path.roleTitle)}
                  className="mt-4 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-800 hover:border-indigo-600 hover:text-indigo-900 transition-colors"
                >
                  Set as My Career Goal
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function RoadmapModule({ workspace, demoMode, onWorkspaceUpdate, onEnableDemoMode }: ModuleProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [weekNumber, setWeekNumber] = useState(workspace.roadmap.length + 1);
  const [category, setCategory] = useState('Core Skill');
  const [aiLoading, setAiLoading] = useState(false);
  const [error, setError] = useState('');
  const [aiOverview, setAiOverview] = useState('');

  async function handleAddMilestone(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    const ws = await api.addRoadmapItem({
      weekNumber,
      title,
      description,
      category,
      dueLabel: `Week ${weekNumber}`,
    });
    onWorkspaceUpdate(ws);
    setTitle('');
    setDescription('');
    setWeekNumber((w) => w + 1);
  }

  async function handleStatusChange(id: number, status: 'pending' | 'in_progress' | 'completed') {
    const ws = await api.updateRoadmapStatus(id, status);
    onWorkspaceUpdate(ws);
  }

  async function handleGenerateAiRoadmap(forceDemo = false) {
    setError('');
    if (demoMode || forceDemo) {
      setAiOverview(DEMO_AI_SAMPLES.roadmap.overview);
      let ws = workspace;
      for (const m of DEMO_AI_SAMPLES.roadmap.milestones) {
        ws = await api.addRoadmapItem({
          weekNumber: m.week_number,
          title: m.title,
          description: m.description,
          category: m.category,
          dueLabel: m.due_label,
        });
      }
      onWorkspaceUpdate(ws);
      return;
    }

    setAiLoading(true);
    try {
      const res = await api.aiRoadmap({
        careerGoal: workspace.student.career_goal,
        saveToRoadmap: true,
      });
      setAiOverview(res.result.overview || 'Added personalized milestones to your connected roadmap.');
      onWorkspaceUpdate(res.workspace);
    } catch (err) {
      if (err instanceof ApiError && err.demoAvailable) {
        setError(`${err.message} Switch to Demo Mode to insert sample weekly milestones.`);
      } else {
        setError(err instanceof Error ? err.message : 'Unable to generate roadmap.');
      }
    } finally {
      setAiLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">02. Roadmap — Weekly Career Milestones</h2>
              <p className="mt-1 text-sm text-slate-600">
                Track weekly goals toward <strong className="text-slate-900">{workspace.student.career_goal}</strong>.
                Completing items updates your Career Readiness Score automatically.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleGenerateAiRoadmap(false)}
              disabled={aiLoading}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-900 transition-colors disabled:opacity-60 whitespace-nowrap"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {aiLoading ? 'Generating Plan...' : 'Generate AI Roadmap'}
            </button>
          </div>

          {error && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
              <span>{error}</span>
              <button
                type="button"
                onClick={() => {
                  onEnableDemoMode();
                  handleGenerateAiRoadmap(true);
                }}
                className="rounded-md bg-amber-900 px-3 py-1 font-semibold text-white"
              >
                Add Demo Milestones
              </button>
            </div>
          )}

          {aiOverview && (
            <p className="mt-4 rounded-lg bg-indigo-50/70 px-3.5 py-2.5 text-xs text-indigo-950">{aiOverview}</p>
          )}

          <div className="mt-6 space-y-3">
            {workspace.roadmap.length === 0 ? (
              <p className="text-sm text-slate-500">No milestones yet. Add one on the right or generate an AI roadmap.</p>
            ) : (
              workspace.roadmap.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      aria-label={`Toggle completion for ${item.title}`}
                      onClick={() =>
                        handleStatusChange(item.id, item.status === 'completed' ? 'pending' : 'completed')
                      }
                      className="mt-0.5 text-indigo-700 hover:text-indigo-900"
                    >
                      {item.status === 'completed' ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                      ) : item.status === 'in_progress' ? (
                        <Clock className="h-5 w-5 text-amber-600" />
                      ) : (
                        <Circle className="h-5 w-5 text-slate-300" />
                      )}
                    </button>
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono-num font-semibold text-indigo-700">{item.due_label}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="capitalize">{item.status.replace('_', ' ')}</span>
                      </div>
                      <h3
                        className={`mt-0.5 text-sm font-bold ${
                          item.status === 'completed' ? 'text-slate-400 line-through' : 'text-slate-900'
                        }`}
                      >
                        {item.title}
                      </h3>
                      {item.description && <p className="mt-1 text-xs text-slate-600">{item.description}</p>}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      aria-label={`Status for ${item.title}`}
                      value={item.status}
                      onChange={(e) =>
                        handleStatusChange(item.id, e.target.value as 'pending' | 'in_progress' | 'completed')
                      }
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
                    >
                      <option value="pending">Pending</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                    <button
                      type="button"
                      aria-label={`Delete ${item.title}`}
                      onClick={async () => onWorkspaceUpdate(await api.deleteRoadmapItem(item.id))}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="text-sm font-bold text-slate-900">Weekly Milestone Progress (Chart.js)</h3>
            <div className="mt-4">
              <RoadmapProgressBarChart roadmap={workspace.roadmap} />
            </div>
          </div>

          <form onSubmit={handleAddMilestone} className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Add Custom Weekly Goal</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700">Week #</label>
                <input
                  type="number"
                  min={1}
                  max={24}
                  value={weekNumber}
                  onChange={(e) => setWeekNumber(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Category</label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Goal Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Complete REST API authentication lab"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Notes / Deliverable</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Push working endpoints and README to GitHub"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
              />
            </div>
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-900"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Weekly Milestone
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export function LearnSkillGapModule({ workspace, demoMode, onWorkspaceUpdate, onEnableDemoMode }: ModuleProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Technical');
  const [currentLevel, setCurrentLevel] = useState(2);
  const [targetLevel, setTargetLevel] = useState(4);
  const [loadingAi, setLoadingAi] = useState(false);
  const [error, setError] = useState('');
  const [gapReport, setGapReport] = useState<any>(null);
  const [isDemoOutput, setIsDemoOutput] = useState(false);

  async function handleAddSkill(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    const ws = await api.addSkill({ name, category, currentLevel, targetLevel });
    onWorkspaceUpdate(ws);
    setName('');
  }

  async function runSkillGapAnalysis(forceDemo = false) {
    setError('');
    if (demoMode || forceDemo) {
      setGapReport(DEMO_AI_SAMPLES.skillGap);
      setIsDemoOutput(true);
      return;
    }
    setLoadingAi(true);
    try {
      const res = await api.aiSkillGap({ careerGoal: workspace.student.career_goal });
      setGapReport(res.result);
      setIsDemoOutput(false);
    } catch (err) {
      if (err instanceof ApiError && err.demoAvailable) {
        setError(`${err.message} Switch to Demo Mode to view sample gap recommendations.`);
      } else {
        setError(err instanceof Error ? err.message : 'Unable to run skill-gap analysis.');
      }
    } finally {
      setLoadingAi(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">03. Learn & Upskill — Smart Skill Gap Detector</h2>
              <p className="mt-1 text-sm text-slate-600">
                Compare your current skills (1–5) against target requirements for{' '}
                <strong className="text-slate-900">{workspace.student.career_goal}</strong>.
              </p>
            </div>
            <button
              type="button"
              onClick={() => runSkillGapAnalysis(false)}
              disabled={loadingAi}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-900 disabled:opacity-60 whitespace-nowrap"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {loadingAi ? 'Analyzing Gaps...' : 'Run AI Skill Gap Detector'}
            </button>
          </div>

          {error && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
              <span>{error}</span>
              <button
                type="button"
                onClick={() => {
                  onEnableDemoMode();
                  runSkillGapAnalysis(true);
                }}
                className="rounded-md bg-amber-900 px-3 py-1 font-semibold text-white"
              >
                Run Demo Sample
              </button>
            </div>
          )}

          <div className="mt-6 overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="py-2.5 pr-3">Competency</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5 pr-3 text-right">Current</th>
                  <th className="py-2.5 pr-3 text-right">Target</th>
                  <th className="py-2.5 text-right">Adjust</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {workspace.skills.map((skill) => (
                  <tr key={skill.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-3">
                      <div className="font-semibold text-slate-900">{skill.name}</div>
                      <div className="text-xs text-slate-500">{skill.category}</div>
                    </td>
                    <td className="py-3 pr-3 text-xs font-medium">
                      {skill.status === 'acquired' ? (
                        <span className="text-emerald-700">On Target</span>
                      ) : skill.status === 'gap' ? (
                        <span className="text-red-700">Priority Gap</span>
                      ) : (
                        <span className="text-amber-700">Developing</span>
                      )}
                    </td>
                    <td className="font-mono-num py-3 pr-3 text-right font-semibold text-slate-900">
                      {skill.current_level}/5
                    </td>
                    <td className="font-mono-num py-3 pr-3 text-right text-slate-500">{skill.target_level}/5</td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={async () =>
                            onWorkspaceUpdate(
                              await api.updateSkill(skill.id, { currentLevel: Math.max(1, skill.current_level - 1) })
                            )
                          }
                          className="rounded border border-slate-200 px-2 py-0.5 text-xs font-semibold hover:bg-slate-100"
                        >
                          -
                        </button>
                        <button
                          type="button"
                          onClick={async () =>
                            onWorkspaceUpdate(
                              await api.updateSkill(skill.id, { currentLevel: Math.min(5, skill.current_level + 1) })
                            )
                          }
                          className="rounded border border-slate-200 px-2 py-0.5 text-xs font-semibold hover:bg-slate-100"
                        >
                          +
                        </button>
                        <button
                          type="button"
                          aria-label={`Remove ${skill.name}`}
                          onClick={async () => onWorkspaceUpdate(await api.deleteSkill(skill.id))}
                          className="ml-1 rounded p-1 text-slate-400 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="text-sm font-bold text-slate-900">Skill Gap Radar (Chart.js)</h3>
            <div className="mt-3">
              <SkillGapRadarChart skills={workspace.skills} />
            </div>
          </div>

          <form onSubmit={handleAddSkill} className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Track Another Skill</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700">Skill Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="PostgreSQL / Docker"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Category</label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700">Current (1–5)</label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={currentLevel}
                  onChange={(e) => setCurrentLevel(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Target (1–5)</label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={targetLevel}
                  onChange={(e) => setTargetLevel(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-900"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Skill Benchmark
            </button>
          </form>
        </div>
      </div>

      {gapReport && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900">AI Skill Gap Recommendations & Learning Resources</h3>
            {isDemoOutput && <span className="text-xs font-semibold text-amber-700">Demo Mode · Sample Output</span>}
          </div>
          <p className="text-sm text-slate-700">{gapReport.readinessSummary}</p>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {(gapReport.priorityGaps || []).map((gap: any) => (
              <div key={gap.skillName} className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <h4 className="text-sm font-bold text-slate-900">{gap.skillName}</h4>
                  <span className="font-mono-num text-xs font-semibold text-indigo-700">
                    {gap.currentLevel} → {gap.requiredLevel}/5
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-slate-600">{gap.whyItMatters}</p>
                <p className="mt-2.5 text-xs font-medium text-slate-800">
                  Study Focus: <span className="font-normal text-slate-600">{gap.recommendedResourceTopic}</span>
                </p>
                <p className="mt-1 text-xs font-medium text-slate-800">
                  Practice Task: <span className="font-normal text-slate-600">{gap.practiceTask}</span>
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function ProjectsShowcaseModule({ workspace, demoMode, onWorkspaceUpdate, onEnableDemoMode }: ModuleProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [techStack, setTechStack] = useState('React, SQLite, Express');
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [certificateNote, setCertificateNote] = useState('');
  const [portfolioLink, setPortfolioLink] = useState('');
  const [aiIdeas, setAiIdeas] = useState<any[]>([]);
  const [isDemoOutput, setIsDemoOutput] = useState(false);
  const [loadingAi, setLoadingAi] = useState(false);
  const [error, setError] = useState('');

  async function handleAddProject(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    const ws = await api.addProject({
      title,
      description,
      techStack,
      difficulty,
      status: 'building',
      certificateNote,
      portfolioLink,
    });
    onWorkspaceUpdate(ws);
    setTitle('');
    setDescription('');
    setCertificateNote('');
    setPortfolioLink('');
  }

  async function suggestProjects(forceDemo = false) {
    setError('');
    if (demoMode || forceDemo) {
      setAiIdeas(DEMO_AI_SAMPLES.projects.projects);
      setIsDemoOutput(true);
      return;
    }
    setLoadingAi(true);
    try {
      const res = await api.aiProjects();
      setAiIdeas(res.result.projects || []);
      setIsDemoOutput(false);
    } catch (err) {
      if (err instanceof ApiError && err.demoAvailable) {
        setError(`${err.message} Switch to Demo Mode to preview sample project ideas.`);
      } else {
        setError(err instanceof Error ? err.message : 'Unable to suggest projects.');
      }
    } finally {
      setLoadingAi(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">04. Build & Showcase — Project-Based Learning</h2>
            <p className="mt-1 text-sm text-slate-600">
              Turn skill gaps into verifiable portfolio projects, certificates, and live links.
            </p>
          </div>
          <button
            type="button"
            onClick={() => suggestProjects(false)}
            disabled={loadingAi}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-900 disabled:opacity-60"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {loadingAi ? 'Generating Project Ideas...' : 'Suggest AI Projects for My Gaps'}
          </button>
        </div>

        {error && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => {
                onEnableDemoMode();
                suggestProjects(true);
              }}
              className="rounded-md bg-amber-900 px-3 py-1 font-semibold text-white"
            >
              Show Demo Project Ideas
            </button>
          </div>
        )}

        {aiIdeas.length > 0 && (
          <div className="mt-6 border-t border-slate-100 pt-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Recommended Practical Projects</h3>
              {isDemoOutput && <span className="text-xs font-semibold text-amber-700">Demo Mode · Sample Output</span>}
            </div>
            <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-3">
              {aiIdeas.map((idea) => (
                <div key={idea.title} className="flex flex-col justify-between rounded-xl border border-indigo-100 bg-indigo-50/40 p-4">
                  <div>
                    <p className="text-xs font-medium text-indigo-700">{idea.difficulty} · {idea.tech_stack}</p>
                    <h4 className="mt-1 text-sm font-bold text-slate-900">{idea.title}</h4>
                    <p className="mt-1.5 text-xs text-slate-600">{idea.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () =>
                      onWorkspaceUpdate(
                        await api.addProject({
                          title: idea.title,
                          description: idea.description,
                          techStack: idea.tech_stack,
                          difficulty: idea.difficulty,
                          status: 'planned',
                        })
                      )
                    }
                    className="mt-3 w-full rounded-lg bg-white border border-indigo-200 px-3 py-1.5 text-xs font-semibold text-indigo-900 hover:bg-indigo-100"
                  >
                    + Add to My Portfolio Tracker
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-7">
          {workspace.projects.map((proj) => (
            <div key={proj.id} className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span>{proj.difficulty}</span>
                    <span aria-hidden="true">·</span>
                    <span>{proj.tech_stack}</span>
                  </div>
                  <h3 className="mt-1 text-base font-bold text-slate-900">{proj.title}</h3>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    aria-label={`Project status for ${proj.title}`}
                    value={proj.status}
                    onChange={async (e) =>
                      onWorkspaceUpdate(
                        await api.updateProject(proj.id, {
                          status: e.target.value as 'planned' | 'building' | 'completed',
                        })
                      )
                    }
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
                  >
                    <option value="planned">Planned</option>
                    <option value="building">Building</option>
                    <option value="completed">Completed</option>
                  </select>
                  <button
                    type="button"
                    aria-label={`Delete project ${proj.title}`}
                    onClick={async () => onWorkspaceUpdate(await api.deleteProject(proj.id))}
                    className="rounded-lg p-1.5 text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <p className="mt-2 text-sm text-slate-600">{proj.description}</p>
              {(proj.certificate_note || proj.portfolio_link) && (
                <div className="mt-3 flex flex-wrap gap-4 border-t border-slate-100 pt-3 text-xs text-slate-600">
                  {proj.certificate_note && <span>Certificate: {proj.certificate_note}</span>}
                  {proj.portfolio_link && (
                    <a
                      href={proj.portfolio_link}
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-indigo-700 hover:underline"
                    >
                      View Repository / Link
                    </a>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        <form onSubmit={handleAddProject} className="h-fit rounded-xl border border-slate-200 bg-white p-6 space-y-3 lg:col-span-5">
          <h3 className="text-sm font-bold text-slate-900">Log Project or Certificate</h3>
          <div>
            <label className="block text-xs font-medium text-slate-700">Project Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Student Budget & Scholarship Tracker"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What problem does it solve and what did you build?"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700">Tech Stack</label>
              <input
                type="text"
                value={techStack}
                onChange={(e) => setTechStack(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Difficulty</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm"
              >
                <option>Starter</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Certificate / Recognition (optional)</label>
            <input
              type="text"
              value={certificateNote}
              onChange={(e) => setCertificateNote(e.target.value)}
              placeholder="Buildathon 2026 Participation Certificate"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">GitHub / Demo URL (optional)</label>
            <input
              type="url"
              value={portfolioLink}
              onChange={(e) => setPortfolioLink(e.target.value)}
              placeholder="https://github.com/..."
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
            />
          </div>
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-900"
          >
            <Plus className="h-3.5 w-3.5" />
            Save to Build & Showcase
          </button>
        </form>
      </div>
    </div>
  );
}
