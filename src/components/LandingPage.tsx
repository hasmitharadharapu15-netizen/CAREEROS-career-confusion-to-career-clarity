import { useState } from 'react';
import {
  ArrowRight,
  Bot,
  Briefcase,
  Compass,
  FileCheck2,
  FolderGit2,
  Globe,
  GraduationCap,
  Map,
  Menu,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import {
  BUSINESS_MODEL_PILLARS,
  CORE_MODULES,
  HOW_IT_WORKS_STEPS,
  HYPOTHETICAL_FINANCIALS,
  SIX_USPS,
  STAKEHOLDER_BENEFITS,
  STUDENT_PROBLEMS,
} from '../data/platformData';
import type { ModuleKey } from '../types/careeros';
import { BusinessModelChart } from './Charts';

interface LandingPageProps {
  isAuthenticated: boolean;
  onGetStarted: () => void;
  onOpenModule: (moduleKey: ModuleKey) => void;
  onLaunchDemo: () => void;
}

const MODULE_ICONS: Record<Exclude<ModuleKey, 'overview'>, typeof Compass> = {
  discover: Compass,
  roadmap: Map,
  learn: Target,
  projects: FolderGit2,
  opportunities: Globe,
  identity: FileCheck2,
  jobs: Briefcase,
  agent: Bot,
};

export function LandingPage({ isAuthenticated, onGetStarted, onOpenModule, onLaunchDemo }: LandingPageProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeStakeholder, setActiveStakeholder] = useState<'Students' | 'Colleges' | 'Employers'>('Students');
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [campusImgFailed, setCampusImgFailed] = useState(false);
  const [previewPrompt, setPreviewPrompt] = useState('What should I focus on in Year 2 to become internship-ready?');

  const previewAnswers: Record<string, string> = {
    'What should I focus on in Year 2 to become internship-ready?':
      'Start by benchmarking your baseline in Learn & Upskill, ship 2 practical projects in Build & Showcase that prove SQL and API skills, and keep your Roadmap at 1 weekly milestone.',
    'How does CareerOS compute my Career Readiness Score?':
      'Your 0–100 score combines Skills Mastery (25 pts), Roadmap Progress (20 pts), Practical Projects (25 pts), Professional Identity & Resume (15 pts), and Interview Practice (15 pts).',
    'How are all 8 modules connected?':
      'When Discover updates your target role, your Skill Gap Detector recalculates targets, Project suggestions adapt, and your AI Career Agent uses that live context (with your permission).',
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Bar Contract: 3 clean zones (Wordmark | 5 single-line links | 1 primary CTA) */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          <a href="#top" className="font-display text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            CareerOS
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#modules" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              Modules
            </a>
            <a href="#how-it-works" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              How It Works
            </a>
            <a href="#stakeholders" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              Stakeholders
            </a>
            <a href="#business-model" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              Business Model
            </a>
            <button
              type="button"
              onClick={() => onOpenModule('overview')}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Dashboard
            </button>
          </nav>

          <div className="hidden md:flex items-center shrink-0">
            <button
              type="button"
              onClick={isAuthenticated ? () => onOpenModule('overview') : onGetStarted}
              className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-900 transition-colors whitespace-nowrap shrink-0"
            >
              {isAuthenticated ? 'Open Workspace' : 'Get Started'}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="md:hidden rounded-lg p-2 text-slate-700 hover:bg-slate-100"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col gap-3 text-sm font-medium text-slate-700">
              <a href="#modules" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
                Modules
              </a>
              <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
                How It Works
              </a>
              <a href="#stakeholders" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
                Stakeholders
              </a>
              <a href="#business-model" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
                Business Model
              </a>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenModule('overview');
                }}
                className="py-1.5 text-left"
              >
                Dashboard
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  isAuthenticated ? onOpenModule('overview') : onGetStarted();
                }}
                className="mt-1 rounded-lg bg-slate-900 px-4 py-2.5 text-center text-xs font-semibold text-white"
              >
                {isAuthenticated ? 'Open Workspace' : 'Get Started'}
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <main id="top">
        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
            <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
              <div className="flex flex-col justify-center lg:col-span-6">
                <p className="text-sm font-semibold text-indigo-700">
                  CareerOS · From Career Confusion to Career Clarity
                </p>
                <h1 className="mt-3 text-[clamp(2.25rem,4vw,3.6rem)] font-extrabold leading-[1.1] tracking-tight text-slate-900 [text-wrap:balance]">
                  Your Future. Your Skills. Your Career. All Connected.
                </h1>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                  One Student. One Profile. One Connected Career Journey. CareerOS unites career discovery, skill-gap
                  diagnostics, weekly roadmaps, practical projects, resume review, and an AI Career Agent in a single
                  student companion built from Year 1 onward.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={isAuthenticated ? () => onOpenModule('overview') : onGetStarted}
                    className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-900 transition-colors whitespace-nowrap"
                  >
                    <span>Get Started</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <a
                    href="#modules"
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap"
                  >
                    Explore CareerOS
                  </a>
                  <button
                    type="button"
                    onClick={onLaunchDemo}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-indigo-700 hover:text-indigo-900 transition-colors whitespace-nowrap"
                  >
                    Launch Sample Student Dashboard
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="h-full min-h-[280px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                  {!heroImgFailed ? (
                    <img
                      src="/src/assets/images/hero_careeros_studio_1796196647270.jpg"
                      alt="College students collaborating on software projects and career roadmaps inside a sunlit university innovation studio"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full min-h-[280px] flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-800 p-8 text-white">
                      <GraduationCap className="h-10 w-10 text-indigo-300" />
                      <p className="mt-3 text-center text-sm font-semibold">CareerOS Student Innovation Studio</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 4-column summary strip below split */}
            <div className="mt-12 grid grid-cols-2 gap-6 border-t border-slate-200 pt-8 md:grid-cols-4">
              <div>
                <p className="font-mono-num text-2xl font-bold text-slate-900">08</p>
                <p className="mt-1 text-sm font-medium text-slate-600">Connected Career Modules</p>
              </div>
              <div>
                <p className="font-mono-num text-2xl font-bold text-slate-900">0–100</p>
                <p className="mt-1 text-sm font-medium text-slate-600">Live Career Readiness Score</p>
              </div>
              <div>
                <p className="font-mono-num text-2xl font-bold text-slate-900">Year 1–4</p>
                <p className="mt-1 text-sm font-medium text-slate-600">Early-Start Student Guidance</p>
              </div>
              <div>
                <p className="font-mono-num text-2xl font-bold text-slate-900">SQLite + AI</p>
                <p className="mt-1 text-sm font-medium text-slate-600">Persistent Profile & Gemini AI</p>
              </div>
            </div>
          </div>
        </section>

        {/* Problem & Solution Section (8 Major Student Problems) */}
        <section id="problems" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-indigo-700">Why Fragmented Portals Fail Students</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl [text-wrap:balance]">
              Eight real student barriers solved in one connected system
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Students do not need another standalone resume template or passive job board. CareerOS resolves the eight
              root obstacles that cause career confusion.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2">
            {STUDENT_PROBLEMS.map((item) => (
              <div
                key={item.number}
                className="rounded-xl border border-slate-200 bg-white p-6 transition-colors hover:border-indigo-200"
              >
                <div className="flex items-baseline gap-3">
                  <span className="font-mono-num text-xs font-semibold text-indigo-700">{item.number}.</span>
                  <h3 className="text-base font-bold text-slate-900">{item.problem}</h3>
                </div>
                <p className="mt-2 text-sm text-slate-600">{item.pain}</p>
                <p className="mt-3 border-t border-slate-100 pt-3 text-sm font-medium text-slate-800">
                  CareerOS Solution: <span className="font-normal text-slate-600">{item.solution}</span>
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Eight Essential Modules Grid */}
        <section id="modules" className="border-y border-slate-200 bg-white py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-sm font-semibold text-indigo-700">Complete Career Architecture</p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl [text-wrap:balance]">
                  Eight integrated modules powered by one student profile
                </h2>
              </div>
              <button
                type="button"
                onClick={onLaunchDemo}
                className="inline-flex items-center gap-2 self-start rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                Explore Live Workspace
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {CORE_MODULES.map((mod) => {
                const Icon = MODULE_ICONS[mod.key];
                return (
                  <button
                    key={mod.key}
                    type="button"
                    onClick={() => onOpenModule(mod.key)}
                    className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/50 p-5 text-left transition-all hover:border-indigo-300 hover:bg-white hover:shadow-sm"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono-num text-xs font-semibold text-slate-400">{mod.index}</span>
                        <Icon className="h-4 w-4 text-indigo-700" />
                      </div>
                      <h3 className="mt-4 text-base font-bold text-slate-900 group-hover:text-indigo-900">
                        {mod.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">{mod.shortDesc}</p>
                    </div>
                    <div className="mt-5 flex items-center justify-between border-t border-slate-200/80 pt-3 text-xs font-medium text-indigo-700">
                      <span className="truncate pr-2">{mod.outcome}</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Six Unique Selling Points (USPs) */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-indigo-700">What Sets CareerOS Apart</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl [text-wrap:balance]">
              Six connected engines built for measurable student clarity
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {SIX_USPS.map((usp, idx) => (
              <div key={usp.title} className="rounded-xl border border-slate-200 bg-white p-6">
                <p className="font-mono-num text-xs font-semibold text-indigo-700">0{idx + 1}</p>
                <h3 className="mt-2 text-base font-bold text-slate-900">{usp.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{usp.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How It Works (4 Steps) */}
        <section id="how-it-works" className="border-y border-slate-200 bg-white py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-indigo-700">How It Works</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Four structured steps from first login to career readiness
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {HOW_IT_WORKS_STEPS.map((item) => (
                <div key={item.step} className="rounded-xl border border-slate-200 bg-slate-50/50 p-6">
                  <span className="font-mono-num text-sm font-bold text-indigo-700">Step {item.step}</span>
                  <h3 className="mt-3 text-base font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* AI Career Agent Preview */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 gap-8 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:grid-cols-12 lg:p-10">
            <div className="flex flex-col justify-between lg:col-span-5">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-700">
                  <Sparkles className="h-4 w-4" />
                  <span>Module 08 · Context-Aware Guidance</span>
                </div>
                <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
                  Meet your AI Career Agent—connected across every module
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  Unlike generic chatbots that start from zero every time, the CareerOS Agent reads your target role,
                  detected skill gaps, completed projects, and roadmap progress—only when you grant progress memory
                  permission.
                </p>
              </div>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => onOpenModule('agent')}
                  className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-900 transition-colors"
                >
                  Chat with AI Career Agent
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                <p className="text-xs font-semibold text-slate-500">Interactive Agent Preview · Select a student question</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {Object.keys(previewAnswers).map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setPreviewPrompt(q)}
                      className={`rounded-lg border px-3 py-1.5 text-left text-xs font-medium transition-colors ${
                        previewPrompt === q
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-950'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {q}
                    </button>
                  ))}
                </div>

                <div className="mt-4 space-y-3 border-t border-slate-200 pt-4">
                  <div className="text-xs text-slate-500">
                    Student Prompt <span aria-hidden="true">·</span> Connected Profile Memory: Enabled
                  </div>
                  <p className="text-sm font-medium text-slate-900">{previewPrompt}</p>
                  <div className="rounded-lg border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-700">
                    {previewAnswers[previewPrompt]}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Benefits for Students, Colleges & Employers */}
        <section id="stakeholders" className="border-y border-slate-200 bg-white py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <div className="h-full min-h-[260px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                  {!campusImgFailed ? (
                    <img
                      src="/src/assets/images/campus_career_center_1796196648658.jpg"
                      alt="University career workshop space with students showcasing software engineering projects"
                      referrerPolicy="no-referrer"
                      onError={() => setCampusImgFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full min-h-[260px] items-center justify-center bg-slate-900 text-white">
                      <span className="text-sm font-semibold">Campus Career Center</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-col justify-center lg:col-span-7">
                <p className="text-sm font-semibold text-indigo-700">Built for the Whole Campus Ecosystem</p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  Shared value for students, colleges, and employers
                </h2>

                <div className="mt-6 inline-flex w-fit rounded-lg bg-slate-100 p-1">
                  {(['Students', 'Colleges', 'Employers'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setActiveStakeholder(tab)}
                      className={`rounded-md px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                        activeStakeholder === tab
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                <ul className="mt-6 space-y-4">
                  {STAKEHOLDER_BENEFITS[activeStakeholder].map((point, index) => (
                    <li key={point} className="flex items-start gap-3 border-b border-slate-100 pb-4 last:border-b-0">
                      <span className="font-mono-num mt-0.5 text-xs font-bold text-indigo-700">0{index + 1}</span>
                      <span className="text-sm leading-relaxed text-slate-700 sm:text-base">{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Dedicated Business Model Section */}
        <section id="business-model" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold text-indigo-700">Sustainable & Student-First Business Model</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              How CareerOS sustains free core access while scaling across campuses
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Every student receives core profile, roadmap, skill tracking, and verified opportunity access free. Growth
              is funded through six transparent channels below.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {BUSINESS_MODEL_PILLARS.map((pillar) => (
              <div key={pillar.title} className="rounded-xl border border-slate-200 bg-white p-5">
                <h3 className="text-base font-bold text-slate-900">{pillar.title}</h3>
                <p className="mt-1 text-xs font-medium text-indigo-700">{pillar.pricing}</p>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{pillar.detail}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-lg font-bold text-slate-900">Hypothetical Revenue vs. Cost Illustration</h3>
                <span className="text-xs font-medium text-amber-700">
                  Hypothetical Example · Not Guaranteed Profits
                </span>
              </div>
              <p className="mt-1.5 text-sm text-slate-600">
                Illustrative unit-economics scenario for a college AI buildathon plan showing how campus licenses
                subsidize free student accounts.
              </p>
              <div className="mt-6">
                <BusinessModelChart />
              </div>
            </div>

            <div className="lg:col-span-6">
              <h4 className="text-sm font-bold text-slate-900">Illustrative Scenario Table (USD / Year)</h4>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                      <th className="py-2.5 pr-3">Stage</th>
                      <th className="py-2.5 pr-3">Illustrative Reach</th>
                      <th className="py-2.5 pr-3 text-right">Est. Revenue</th>
                      <th className="py-2.5 text-right">Est. Costs</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {HYPOTHETICAL_FINANCIALS.map((row) => (
                      <tr key={row.year}>
                        <td className="py-3 pr-3 font-semibold text-slate-900">
                          <div>{row.year}</div>
                          <div className="text-xs font-normal text-slate-500">{row.breakdown}</div>
                        </td>
                        <td className="py-3 pr-3 text-xs text-slate-600">{row.students}</td>
                        <td className="font-mono-num py-3 pr-3 text-right font-semibold text-slate-900">
                          ${row.revenue.toLocaleString()}
                        </td>
                        <td className="font-mono-num py-3 text-right text-slate-600">
                          ${row.expenses.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-4 text-xs text-slate-500">
                Disclosure: Figures above are hypothetical planning illustrations covering cloud hosting, Gemini AI
                inference costs, mentor workshops, and engineering support—not guaranteed financial returns.
              </p>
            </div>
          </div>
        </section>

        {/* Final Call to Action */}
        <section className="border-t border-slate-200 bg-slate-900 py-16 text-white">
          <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
            <div>
              <p className="text-xs font-semibold text-indigo-300">
                CareerOS — One Student. One Profile. One Connected Career Journey.
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl [text-wrap:balance]">
                Turn career confusion into measurable weekly clarity.
              </h2>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <button
                type="button"
                onClick={isAuthenticated ? () => onOpenModule('overview') : onGetStarted}
                className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 hover:bg-indigo-50 transition-colors whitespace-nowrap"
              >
                {isAuthenticated ? 'Go to Dashboard' : 'Create Free Profile'}
              </button>
              <button
                type="button"
                onClick={onLaunchDemo}
                className="rounded-lg border border-slate-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                Try Demo Workspace
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <span className="font-display font-bold text-slate-900">CareerOS</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>Your Personal AI Career Companion · Built for Student Career Clarity</span>
          </div>
          <div className="flex flex-wrap gap-5">
            <a href="#modules" className="hover:text-slate-900">
              Modules
            </a>
            <a href="#business-model" className="hover:text-slate-900">
              Business Model
            </a>
            <button type="button" onClick={() => onOpenModule('opportunities')} className="hover:text-slate-900">
              Verified Opportunities
            </button>
            <button type="button" onClick={() => onOpenModule('overview')} className="hover:text-slate-900">
              Student Dashboard
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
