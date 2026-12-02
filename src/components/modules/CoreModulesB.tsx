import { useState } from 'react';
import { ExternalLink, Plus, Send, Sparkles, Trash2 } from 'lucide-react';
import { DEMO_AI_SAMPLES, SAMPLE_DEMO_OPPORTUNITIES, VERIFIED_OPPORTUNITIES } from '../../data/platformData';
import { api, ApiError } from '../../services/api';
import type { WorkspaceData } from '../../types/careeros';

interface ModuleProps {
  workspace: WorkspaceData;
  demoMode: boolean;
  onWorkspaceUpdate: (ws: WorkspaceData) => void;
  onEnableDemoMode: () => void;
}

export function OpportunitiesModule({ workspace, onWorkspaceUpdate }: ModuleProps) {
  const [filter, setFilter] = useState<string>('All');
  const [savedNotice, setSavedNotice] = useState('');

  const categories = ['All', 'Open Source', 'Student Pack', 'Hackathon', 'Coursework', 'Internship Portal'];
  const filteredVerified =
    filter === 'All' ? VERIFIED_OPPORTUNITIES : VERIFIED_OPPORTUNITIES.filter((o) => o.category === filter);

  async function trackOpportunity(company: string, role: string, opportunityType: string, notes: string) {
    const ws = await api.addApplication({
      company,
      role,
      opportunityType,
      status: 'Saved',
      notes,
    });
    onWorkspaceUpdate(ws);
    setSavedNotice(`Saved "${role}" to your Internships & Jobs application tracker.`);
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900">05. Opportunities — Verified Student Programs</h2>
            <p className="mt-1 text-sm text-slate-600">
              Official student programs, hackathons, and internship portals—strictly separated from illustrative sample
              entries below.
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                filter === cat ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {savedNotice && (
          <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900">
            {savedNotice}
          </div>
        )}

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredVerified.map((item) => (
            <div key={item.id} className="flex flex-col justify-between rounded-xl border border-slate-200 p-5">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-semibold text-emerald-700">Verified Official Portal</span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span className="text-slate-500">{item.category}</span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span className="text-slate-500">{item.organizer}</span>
                </div>
                <h3 className="mt-2 text-base font-bold text-slate-900">{item.title}</h3>
                <p className="mt-1.5 text-sm text-slate-600">{item.description}</p>
                <p className="mt-2 text-xs text-slate-500">Eligibility: {item.eligibility}</p>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3">
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 hover:text-indigo-900"
                >
                  Visit Official Portal
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() =>
                    trackOpportunity(item.organizer, item.title, item.category, `Official URL: ${item.url}`)
                  }
                  className="ml-auto rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  Save to Tracker
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Clearly Labelled Sample Demonstration Section */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-base font-bold text-slate-900">Illustrative Sample Entries (Demonstration Only)</h3>
          <span className="text-xs font-semibold text-amber-700">
            Sample Content · Not Live Job or Hackathon Listings
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-600">
          CareerOS never invents real employer listings. These clearly labelled sample cards let you test saving items
          into your application tracker.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          {SAMPLE_DEMO_OPPORTUNITIES.map((sample) => (
            <div key={sample.id} className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div>
                <p className="text-xs font-semibold text-amber-700">Sample Demonstration · {sample.type}</p>
                <h4 className="mt-1 text-sm font-bold text-slate-900">{sample.role}</h4>
                <p className="text-xs text-slate-600">{sample.company}</p>
                <p className="mt-2 text-xs text-slate-500">{sample.stipendNote}</p>
                <p className="mt-2 text-xs text-slate-600">Skills: {sample.skills.join(' · ')}</p>
              </div>
              <button
                type="button"
                onClick={() => trackOpportunity(sample.company, sample.role, sample.type, sample.stipendNote)}
                className="mt-4 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
              >
                Test Save to Tracker
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function IdentityModule({ workspace, demoMode, onWorkspaceUpdate, onEnableDemoMode }: ModuleProps) {
  const [headline, setHeadline] = useState(workspace.identity?.headline || '');
  const [bio, setBio] = useState(workspace.identity?.bio || '');
  const [resumeText, setResumeText] = useState(workspace.identity?.resume_text || '');
  const [linkedinUrl, setLinkedinUrl] = useState(workspace.identity?.linkedin_url || '');
  const [githubUrl, setGithubUrl] = useState(workspace.identity?.github_url || '');
  const [portfolioUrl, setPortfolioUrl] = useState(workspace.identity?.portfolio_url || '');

  const [saving, setSaving] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [error, setError] = useState('');
  const [savedMsg, setSavedMsg] = useState('');
  const [aiResult, setAiResult] = useState<any>(null);
  const [isDemoOutput, setIsDemoOutput] = useState(false);

  async function handleSaveIdentity(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    try {
      const ws = await api.updateIdentity({
        headline,
        bio,
        resumeText,
        linkedinUrl,
        githubUrl,
        portfolioUrl,
      });
      onWorkspaceUpdate(ws);
      setSavedMsg('Professional identity details saved to SQLite.');
    } finally {
      setSaving(false);
    }
  }

  async function runResumeReview(forceDemo = false) {
    setError('');
    setSavedMsg('');
    if (demoMode || forceDemo) {
      setAiResult(DEMO_AI_SAMPLES.resumeFeedback);
      setIsDemoOutput(true);
      return;
    }
    setAiLoading(true);
    try {
      const res = await api.aiResumeFeedback({ headline, resumeText });
      setAiResult(res.result);
      setIsDemoOutput(false);
      onWorkspaceUpdate(res.workspace);
    } catch (err) {
      if (err instanceof ApiError && err.demoAvailable) {
        setError(`${err.message} Switch to Demo Mode to preview sample resume feedback.`);
      } else {
        setError(err instanceof Error ? err.message : 'Unable to review resume.');
      }
    } finally {
      setAiLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form onSubmit={handleSaveIdentity} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900">06. Professional Identity — Resume & LinkedIn Studio</h2>
              <p className="mt-1 text-sm text-slate-600">
                Shape your headline, portfolio links, and resume bullets for{' '}
                <strong className="text-slate-900">{workspace.student.career_goal}</strong>.
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs text-slate-500">Resume Score</span>
              <p className="font-mono-num text-xl font-bold text-indigo-700">
                {workspace.identity?.resume_score ?? 0}/100
              </p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">LinkedIn / Portfolio Headline</label>
            <input
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="2nd-Year CS Student · Full-Stack & SQLite Builder"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">Short Bio / About Summary</label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">Resume Content (Paste Draft for AI Feedback)</label>
            <textarea
              rows={7}
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Paste your education, projects, and skill bullets here..."
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-xs leading-relaxed"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-700">LinkedIn URL</label>
              <input
                type="url"
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">GitHub URL</label>
              <input
                type="url"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Portfolio URL</label>
              <input
                type="url"
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
              />
            </div>
          </div>

          {error && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
              <span>{error}</span>
              <button
                type="button"
                onClick={() => {
                  onEnableDemoMode();
                  runResumeReview(true);
                }}
                className="rounded-md bg-amber-900 px-3 py-1 font-semibold text-white"
              >
                Run Demo Review
              </button>
            </div>
          )}

          {savedMsg && <p className="text-xs font-medium text-emerald-700">{savedMsg}</p>}

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              {saving ? 'Saving...' : 'Save Identity Draft'}
            </button>
            <button
              type="button"
              onClick={() => runResumeReview(false)}
              disabled={aiLoading}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-900 disabled:opacity-60"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {aiLoading ? 'Scoring Resume...' : 'Run AI Resume & Headline Review'}
            </button>
          </div>
        </form>

        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">AI Resume & LinkedIn Feedback</h3>
            {isDemoOutput && <span className="text-xs font-semibold text-amber-700">Demo Mode</span>}
          </div>

          {aiResult ? (
            <div className="space-y-4 text-sm">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-medium text-slate-500">Evaluated Resume Score</span>
                <span className="font-mono-num text-2xl font-bold text-indigo-700">{aiResult.score}/100</span>
              </div>
              <p className="text-xs leading-relaxed text-slate-700">{aiResult.summaryFeedback}</p>

              <div className="rounded-lg bg-slate-50 p-3.5">
                <p className="text-xs font-semibold text-slate-900">Suggested LinkedIn Headline</p>
                <p className="mt-1 text-xs text-slate-700">{aiResult.improvedHeadline}</p>
                <button
                  type="button"
                  onClick={() => setHeadline(aiResult.improvedHeadline)}
                  className="mt-2 text-xs font-semibold text-indigo-700 hover:underline"
                >
                  Apply Headline to Draft
                </button>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-900">Stronger Action Bullets</p>
                <ul className="mt-2 space-y-2 text-xs text-slate-700">
                  {(aiResult.rewrittenBullets || []).map((b: string) => (
                    <li key={b} className="rounded-lg border border-slate-100 bg-slate-50/70 p-2.5">
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : workspace.identity?.last_ai_feedback ? (
            <div className="space-y-3 text-xs text-slate-700">
              <p className="font-semibold text-slate-900">Latest Saved Review:</p>
              <p className="leading-relaxed">{workspace.identity.last_ai_feedback}</p>
            </div>
          ) : (
            <p className="text-xs text-slate-500">
              Paste your resume draft on the left and click "Run AI Resume & Headline Review" to get scored feedback.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function JobsInterviewModule({ workspace, demoMode, onWorkspaceUpdate, onEnableDemoMode }: ModuleProps) {
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [opportunityType, setOpportunityType] = useState('Internship');
  const [notes, setNotes] = useState('');

  // Mock Interview State
  const [targetRole, setTargetRole] = useState(workspace.student.career_goal);
  const [question, setQuestion] = useState(
    'Tell me about a software project you built from scratch—how did you structure its data and handle errors?'
  );
  const [rubricHints, setRubricHints] = useState<string[]>([
    'State the user problem clearly.',
    'Explain your database or architecture choice.',
    'Share one measurable outcome or lesson learned.',
  ]);
  const [userAnswer, setUserAnswer] = useState('');
  const [interviewLoading, setInterviewLoading] = useState(false);
  const [evalResult, setEvalResult] = useState<any>(null);
  const [error, setError] = useState('');

  async function handleAddApplication(e: React.FormEvent) {
    e.preventDefault();
    if (!company.trim() || !role.trim()) return;
    const ws = await api.addApplication({
      company,
      role,
      opportunityType,
      status: 'Saved',
      notes,
    });
    onWorkspaceUpdate(ws);
    setCompany('');
    setRole('');
    setNotes('');
  }

  async function generateQuestion(forceDemo = false) {
    setError('');
    setEvalResult(null);
    if (demoMode || forceDemo) {
      setQuestion(DEMO_AI_SAMPLES.interviewQuestion.question);
      setRubricHints(DEMO_AI_SAMPLES.interviewQuestion.rubricHints);
      return;
    }
    setInterviewLoading(true);
    try {
      const res = await api.aiInterview({ mode: 'generate_question', targetRole });
      setQuestion(res.result.question || question);
      setRubricHints(res.result.rubricHints || []);
    } catch (err) {
      if (err instanceof ApiError && err.demoAvailable) {
        setError(`${err.message} Switch to Demo Mode to practice with sample questions.`);
      } else {
        setError(err instanceof Error ? err.message : 'Could not generate question.');
      }
    } finally {
      setInterviewLoading(false);
    }
  }

  async function evaluateAnswer(forceDemo = false) {
    if (!userAnswer.trim()) return;
    setError('');
    if (demoMode || forceDemo) {
      setEvalResult(DEMO_AI_SAMPLES.interviewEval);
      return;
    }
    setInterviewLoading(true);
    try {
      const res = await api.aiInterview({
        mode: 'evaluate_answer',
        targetRole,
        question,
        userAnswer,
      });
      setEvalResult(res.result);
      onWorkspaceUpdate(res.workspace);
    } catch (err) {
      if (err instanceof ApiError && err.demoAvailable) {
        setError(`${err.message} Switch to Demo Mode to view sample interview rubric feedback.`);
      } else {
        setError(err instanceof Error ? err.message : 'Could not evaluate answer.');
      }
    } finally {
      setInterviewLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* AI Mock Interview Coach */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">07. Internships & Jobs — Mock Interview Coach & Tracker</h2>
            <p className="mt-1 text-sm text-slate-600">
              Practice role-specific interview questions with AI rubric scoring and track every application stage.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              aria-label="Target interview role"
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium"
            />
            <button
              type="button"
              onClick={() => generateQuestion(false)}
              disabled={interviewLoading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
            >
              <Sparkles className="h-3.5 w-3.5 text-indigo-700" />
              New Question
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <p className="text-xs font-semibold text-indigo-700">Interview Prompt ({targetRole})</p>
          <p className="mt-1 text-sm font-bold text-slate-900">{question}</p>
          {rubricHints.length > 0 && (
            <p className="mt-2 text-xs text-slate-600">What interviewers look for: {rubricHints.join(' · ')}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700">Your Written Practice Answer</label>
          <textarea
            rows={4}
            value={userAnswer}
            onChange={(e) => setUserAnswer(e.target.value)}
            placeholder="Structure your answer using Context, Technical Approach, and Result..."
            className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
        </div>

        {error && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => {
                onEnableDemoMode();
                evaluateAnswer(true);
              }}
              className="rounded-md bg-amber-900 px-3 py-1 font-semibold text-white"
            >
              Use Demo Feedback
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => evaluateAnswer(false)}
          disabled={interviewLoading || !userAnswer.trim()}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-900 disabled:opacity-60"
        >
          {interviewLoading ? 'Evaluating Answer...' : 'Evaluate Answer & Save Score'}
        </button>

        {evalResult && (
          <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4 space-y-2">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-semibold text-indigo-900">Mock Interview Evaluation</span>
              <span className="font-mono-num text-lg font-bold text-indigo-700">{evalResult.score}/100</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-700">{evalResult.feedback}</p>
            {evalResult.sampleImprovedAnswer && (
              <p className="border-t border-indigo-100 pt-2 text-xs text-slate-700">
                <strong className="text-slate-900">Model Answer Example:</strong> {evalResult.sampleImprovedAnswer}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Application Tracker */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <h3 className="text-base font-bold text-slate-900">Application Pipeline</h3>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="py-2 pr-3">Organization & Role</th>
                  <th className="py-2 pr-3">Type</th>
                  <th className="py-2 pr-3">Stage</th>
                  <th className="py-2 text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {workspace.applications.map((app) => (
                  <tr key={app.id}>
                    <td className="py-3 pr-3">
                      <div className="font-semibold text-slate-900">{app.role}</div>
                      <div className="text-xs text-slate-500">
                        {app.company}
                        {app.is_sample ? ' · Sample Demonstration' : ''}
                      </div>
                    </td>
                    <td className="py-3 pr-3 text-xs text-slate-600">{app.opportunity_type}</td>
                    <td className="py-3 pr-3">
                      <select
                        aria-label={`Stage for ${app.role}`}
                        value={app.status}
                        onChange={async (e) =>
                          onWorkspaceUpdate(
                            await api.updateApplicationStatus(
                              app.id,
                              e.target.value as 'Saved' | 'Applied' | 'Interviewing' | 'Offer'
                            )
                          )
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium"
                      >
                        <option>Saved</option>
                        <option>Applied</option>
                        <option>Interviewing</option>
                        <option>Offer</option>
                      </select>
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        aria-label={`Remove ${app.role}`}
                        onClick={async () => onWorkspaceUpdate(await api.deleteApplication(app.id))}
                        className="rounded p-1 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <form onSubmit={handleAddApplication} className="rounded-xl border border-slate-200 bg-white p-6 space-y-3 lg:col-span-5">
          <h3 className="text-sm font-bold text-slate-900">Track New Application</h3>
          <div>
            <label className="block text-xs font-medium text-slate-700">Organization / Program</label>
            <input
              type="text"
              required
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Acme Systems / GSoC Organization"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Role / Track</label>
            <input
              type="text"
              required
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Software Engineering Intern"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Category</label>
            <select
              value={opportunityType}
              onChange={(e) => setOpportunityType(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm"
            >
              <option>Internship</option>
              <option>Hackathon</option>
              <option>Open Source</option>
              <option>Full-Time</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Notes</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Deadline or referral contact"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
            />
          </div>
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-900"
          >
            <Plus className="h-3.5 w-3.5" />
            Add to Pipeline
          </button>
        </form>
      </div>
    </div>
  );
}

export function CareerAgentModule({ workspace, demoMode, onWorkspaceUpdate, onEnableDemoMode }: ModuleProps) {
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [localSessionMsgs, setLocalSessionMsgs] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([]);

  const displayedMessages = workspace.student.ai_memory_consent ? workspace.messages : localSessionMsgs;

  async function toggleMemoryConsent() {
    const ws = await api.updateProfile({ aiMemoryConsent: !workspace.student.ai_memory_consent });
    onWorkspaceUpdate(ws);
  }

  async function sendMessage(text: string, forceDemo = false) {
    const trimmed = text.trim();
    if (!trimmed) return;
    setError('');
    setInput('');

    if (demoMode || forceDemo) {
      setLocalSessionMsgs((prev) => [
        ...prev,
        { role: 'user', content: trimmed },
        { role: 'assistant', content: DEMO_AI_SAMPLES.agentReply },
      ]);
      return;
    }

    setSending(true);
    try {
      const res = await api.aiAgent({ message: trimmed, contextModule: 'agent' });
      if (!workspace.student.ai_memory_consent) {
        setLocalSessionMsgs((prev) => [
          ...prev,
          { role: 'user', content: trimmed },
          { role: 'assistant', content: res.reply },
        ]);
      }
      onWorkspaceUpdate(res.workspace);
    } catch (err) {
      if (err instanceof ApiError && err.demoAvailable) {
        setError(`${err.message} You can switch to Demo Mode to inspect a sample Agent response.`);
      } else {
        setError(err instanceof Error ? err.message : 'Unable to reach AI Career Agent.');
      }
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold text-slate-900">08. AI Career Agent — Connected Companion</h2>
          <p className="mt-1 text-sm text-slate-600">
            Ask anything across your career journey. With your permission, the Agent connects your Readiness Score,
            skills, roadmap, and projects.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={toggleMemoryConsent}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              workspace.student.ai_memory_consent
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-slate-200 bg-slate-100 text-slate-700'
            }`}
          >
            Progress Memory: {workspace.student.ai_memory_consent ? 'Allowed' : 'Paused'}
          </button>
          {workspace.student.ai_memory_consent && workspace.messages.length > 0 && (
            <button
              type="button"
              onClick={async () => onWorkspaceUpdate(await api.clearAgentMessages())}
              className="text-xs font-medium text-slate-500 hover:text-slate-900"
            >
              Clear History
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          'What is the fastest way to raise my Career Readiness Score this week?',
          'Which project should I build next to close my skill gaps?',
          'Review how my resume aligns with my target role.',
        ].map((starter) => (
          <button
            key={starter}
            type="button"
            onClick={() => sendMessage(starter)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-indigo-300 hover:bg-white"
          >
            {starter}
          </button>
        ))}
      </div>

      <div className="max-h-[380px] space-y-3 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50/60 p-4">
        {displayedMessages.length === 0 ? (
          <p className="text-sm text-slate-500">
            Start a conversation below. Your CareerOS Agent has context on {workspace.student.career_goal} and your{' '}
            {workspace.readiness.totalScore}/100 Readiness Score.
          </p>
        ) : (
          displayedMessages.map((msg, idx) => (
            <div
              key={idx}
              className={`rounded-xl p-4 text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'ml-auto max-w-2xl bg-slate-900 text-white'
                  : 'mr-auto max-w-2xl border border-slate-200 bg-white text-slate-800'
              }`}
            >
              <p className="mb-1 text-[11px] font-semibold opacity-70">
                {msg.role === 'user' ? workspace.student.name : 'CareerOS AI Agent'}
              </p>
              <p className="whitespace-pre-line">{msg.content}</p>
            </div>
          ))
        )}
      </div>

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => {
              onEnableDemoMode();
              sendMessage('Give me a connected career summary based on my profile.', true);
            }}
            className="rounded-md bg-amber-900 px-3 py-1 font-semibold text-white"
          >
            Run Demo Response
          </button>
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about roadmaps, skill gaps, projects, resumes, or interviews..."
          className="flex-1 rounded-lg border border-slate-200 px-4 py-2.5 text-sm focus:border-indigo-600 focus:outline-none"
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-900 disabled:opacity-60"
        >
          <Send className="h-3.5 w-3.5" />
          {sending ? 'Thinking...' : 'Send'}
        </button>
      </form>
    </div>
  );
}
