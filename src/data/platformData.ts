import type { ModuleKey } from '../types/careeros';

export const STUDENT_PROBLEMS = [
  {
    number: '01',
    problem: 'Lack of Career Direction',
    pain: 'Students pick majors or chase trends without knowing which roles align with their strengths.',
    solution: 'Discover runs structured interest and aptitude diagnostics to narrow down 3 clear target roles.',
  },
  {
    number: '02',
    problem: 'Insufficient Guidance',
    pain: 'Campus ratios leave first- and second-year students waiting until final placement season for advice.',
    solution: 'Roadmap and the AI Career Agent provide structured week-by-week guidance from Year 1 onward.',
  },
  {
    number: '03',
    problem: 'Unseen Skill Gaps',
    pain: 'University syllabi rarely highlight the exact technical or workflow skills entry-level roles expect.',
    solution: 'Smart Skill Gap Detector benchmarks current abilities against target job competencies.',
  },
  {
    number: '04',
    problem: 'Lack of Practical Experience',
    pain: 'Students watch tutorials endlessly without shipping real projects employers can inspect.',
    solution: 'Build & Showcase turns every skill gap into a scoped 1–3 week portfolio project.',
  },
  {
    number: '05',
    problem: 'Limited Verified Opportunities',
    pain: 'Students miss hackathons, fellowships, and open-source programs buried across noisy feeds.',
    solution: 'Opportunities curates verified official programs separately from illustrative sample listings.',
  },
  {
    number: '06',
    problem: 'Weak Professional Identity',
    pain: 'Strong coursework goes unnoticed because resumes, LinkedIn headlines, and GitHub profiles lack clarity.',
    solution: 'Professional Identity scores resume drafts and rewrites bullets around measurable impact.',
  },
  {
    number: '07',
    problem: 'Interview & Prep Anxiety',
    pain: 'First-time applicants struggle to articulate project decisions under technical or behavioral questioning.',
    solution: 'Internships & Jobs pairs application tracking with AI mock interviews and rubric feedback.',
  },
  {
    number: '08',
    problem: 'Scattered Career Resources',
    pain: 'Notes, roadmaps, resume drafts, and job links live in ten disconnected tabs and spreadsheets.',
    solution: 'One Connected Student Profile links all eight modules and recalculates your readiness in real time.',
  },
];

export interface ModuleDefinition {
  key: Exclude<ModuleKey, 'overview'>;
  index: string;
  title: string;
  shortDesc: string;
  outcome: string;
}

export const CORE_MODULES: ModuleDefinition[] = [
  {
    key: 'discover',
    index: '01',
    title: 'Discover',
    shortDesc: 'AI-assisted career assessment identifying interests, strengths, and best-fit roles.',
    outcome: 'Turns uncertainty into 3 ranked career paths',
  },
  {
    key: 'roadmap',
    index: '02',
    title: 'Roadmap',
    shortDesc: 'Personalized weekly milestones tailored to your academic year and target role.',
    outcome: 'Converts long-term goals into weekly check-ins',
  },
  {
    key: 'learn',
    index: '03',
    title: 'Learn & Upskill',
    shortDesc: 'Smart Skill Gap Detector comparing your baseline against dream-role benchmarks.',
    outcome: 'Pinpoints exact competencies to practice next',
  },
  {
    key: 'projects',
    index: '04',
    title: 'Build & Showcase',
    shortDesc: 'Practical project recommendations, build tracking, certificates, and portfolio links.',
    outcome: 'Builds verifiable proof beyond coursework',
  },
  {
    key: 'opportunities',
    index: '05',
    title: 'Opportunities',
    shortDesc: 'Curated hackathons, fellowships, workshops, and verified external student portals.',
    outcome: 'Separates verified programs from sample items',
  },
  {
    key: 'identity',
    index: '06',
    title: 'Professional Identity',
    shortDesc: 'AI resume scoring, impact bullet rewrites, LinkedIn headlines, and portfolio audit.',
    outcome: 'Improves recruiter clarity and resume score',
  },
  {
    key: 'jobs',
    index: '07',
    title: 'Internships & Jobs',
    shortDesc: 'Application stage tracker paired with AI mock interview questions and scoring.',
    outcome: 'Prepares confident, structured interview answers',
  },
  {
    key: 'agent',
    index: '08',
    title: 'AI Career Agent',
    shortDesc: 'Context-aware advisor that remembers progress with your permission across all 7 modules.',
    outcome: 'Connects every decision into one conversation',
  },
];

export const SIX_USPS = [
  {
    title: 'Smart Skill Gap Detector',
    description: 'Compares your current proficiency (1–5 scale) against entry-level requirements for your target role.',
  },
  {
    title: 'Next Best Action Engine',
    description: 'Automatically surfaces the single highest-leverage step to raise your readiness score right now.',
  },
  {
    title: 'Career Readiness Score (0–100)',
    description: 'Live composite score weighted across skills, roadmap milestones, projects, resume, and interviews.',
  },
  {
    title: 'One Connected Student Profile',
    description: 'Every assessment, project, and mock interview feeds into one persistent SQLite student record.',
  },
  {
    title: 'Project-Based Learning',
    description: 'Links every identified skill gap directly to a scoped 1–3 week portfolio project you can ship.',
  },
  {
    title: 'Early Career Guidance (Year 1+)',
    description: 'Designed for first-year students through final-year graduates, eliminating last-semester panic.',
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Create One Connected Profile',
    detail: 'Share your academic year, degree, and interests, then run the Discover assessment to lock in a clear goal.',
  },
  {
    step: '02',
    title: 'Detect Gaps & Plan Weekly',
    detail: 'Inspect your Smart Skill Gap radar and generate a realistic 6-week roadmap tailored to your semester load.',
  },
  {
    step: '03',
    title: 'Build Projects & Polish Identity',
    detail: 'Ship practical portfolio projects, log certificates, and run AI feedback on your resume and LinkedIn headline.',
  },
  {
    step: '04',
    title: 'Practice Interviews & Apply',
    detail: 'Rehearse role-specific questions with AI scoring and track applications toward verified student opportunities.',
  },
];

export const STAKEHOLDER_BENEFITS = {
  Students: [
    'Replace fragmented tabs and guesswork with one structured 0–100 readiness workspace.',
    'Start building clarity and portfolio proof from Year 1 instead of waiting for final placement week.',
    'Get concrete, honest AI feedback on resumes, skill gaps, and mock interview answers.',
  ],
  Colleges: [
    'Scale structured career mentoring across thousands of undergraduates without overloading placement cells.',
    'Track cohort-level skill gaps and project completion readiness early in the degree lifecycle.',
    'Equip first-year orientation and faculty mentors with a unified progress companion.',
  ],
  Employers: [
    'Evaluate candidates backed by completed projects, verified skill progression, and clear portfolios.',
    'Connect directly with prepared interns through campus workshops and hackathon tracks.',
    'Reduce early-career screening noise by focusing on demonstrated practical readiness.',
  ],
};

export interface VerifiedOpportunity {
  id: string;
  title: string;
  organizer: string;
  category: 'Open Source' | 'Student Pack' | 'Hackathon' | 'Coursework' | 'Internship Portal';
  eligibility: string;
  url: string;
  description: string;
}

export const VERIFIED_OPPORTUNITIES: VerifiedOpportunity[] = [
  {
    id: 'gsoc',
    title: 'Google Summer of Code (GSoC)',
    organizer: 'Google Open Source',
    category: 'Open Source',
    eligibility: 'University students & beginner open-source contributors',
    url: 'https://summerofcode.withgoogle.com/',
    description: 'Global mentorship program introducing students to open-source software development with real organizations.',
  },
  {
    id: 'gh-pack',
    title: 'GitHub Student Developer Pack',
    organizer: 'GitHub Education',
    category: 'Student Pack',
    eligibility: 'Verified college students with academic email or ID',
    url: 'https://education.github.com/pack',
    description: 'Free developer tools, cloud credits, domain names, and learning resources for building student projects.',
  },
  {
    id: 'mlh',
    title: 'Major League Hacking (MLH) Official Seasons',
    organizer: 'Major League Hacking',
    category: 'Hackathon',
    eligibility: 'Students globally (in-person & virtual weekend hackathons)',
    url: 'https://mlh.io/seasons',
    description: 'Verified global calendar of student hackathons for shipping team prototypes and building portfolios.',
  },
  {
    id: 'nptel',
    title: 'NPTEL / SWAYAM Technical Certifications',
    organizer: 'IITs & Ministry of Education',
    category: 'Coursework',
    eligibility: 'Undergraduate & postgraduate learners',
    url: 'https://nptel.ac.in/',
    description: 'Free structured university-level engineering and computer science video courses with optional proctored certificates.',
  },
  {
    id: 'aicte',
    title: 'AICTE National Internship Portal',
    organizer: 'All India Council for Technical Education',
    category: 'Internship Portal',
    eligibility: 'Registered college students across partner institutions',
    url: 'https://internship.aicte-india.org/',
    description: 'Official government-backed portal listing verified academic, public-sector, and industry internships.',
  },
];

export const SAMPLE_DEMO_OPPORTUNITIES = [
  {
    id: 'sample-1',
    company: 'Sample FinTech Labs (Demo)',
    role: 'Junior Backend & SQL Intern',
    type: 'Internship',
    stipendNote: 'Illustrative sample entry for workflow demonstration only',
    skills: ['Python', 'SQL', 'REST APIs'],
  },
  {
    id: 'sample-2',
    company: 'Campus Sustainability Buildathon (Demo)',
    role: '48-Hour Student Prototype Track',
    type: 'Hackathon',
    stipendNote: 'Illustrative sample entry — not a live event posting',
    skills: ['JavaScript', 'Chart.js', 'UI Design'],
  },
  {
    id: 'sample-3',
    company: 'Northstar Cloud Systems (Demo)',
    role: 'First-Year Engineering Mentorship Workshop',
    type: 'Workshop',
    stipendNote: 'Illustrative sample entry — demonstration placeholder',
    skills: ['Git', 'Linux Basics', 'Problem Solving'],
  },
];

export const BUSINESS_MODEL_PILLARS = [
  {
    title: 'Freemium Student Subscriptions',
    pricing: 'Free core profile · $4/mo (or campus-bundled) Pro',
    detail: 'Core profile, 1 roadmap, skill tracker, and verified portal directory remain free for every student.',
  },
  {
    title: 'Premium AI Features',
    pricing: 'Usage-tiered AI Credits / Pro Plan',
    detail: 'Unlimited AI mock interview sessions, deep resume rewrites, and multi-role skill gap simulations.',
  },
  {
    title: 'College & University Partnerships',
    pricing: 'Annual B2B Campus License',
    detail: 'Placement-cell analytics, faculty mentor dashboards, and Year-1 career readiness cohorts.',
  },
  {
    title: 'Employer Partnerships',
    pricing: 'Sponsored Buildathons & Campus Tracks',
    detail: 'Employers sponsor real problem statements and discover candidates with verified project portfolios.',
  },
  {
    title: 'Disclosed Course Referral Commissions',
    pricing: 'Transparent affiliate disclosure',
    detail: 'Optional upskilling referrals with 100% clear disclosure and free alternatives always listed alongside.',
  },
  {
    title: 'Paid Live Workshops & Bootcamps',
    pricing: 'Cohort weekend sprints',
    detail: 'Mentor-led portfolio clinics, system design labs, and placement readiness bootcamps.',
  },
];

// Clearly labelled hypothetical buildathon planning figures (NOT guaranteed profits)
export const HYPOTHETICAL_FINANCIALS = [
  {
    year: 'Year 1 (Pilot)',
    students: '2,500 active (2 pilot colleges)',
    revenue: 42000,
    expenses: 36000,
    breakdown: 'Campus pilots ($20k), Pro AI subs ($14k), Workshops ($8k)',
  },
  {
    year: 'Year 2 (Growth)',
    students: '15,000 active (12 colleges)',
    revenue: 185000,
    expenses: 132000,
    breakdown: 'Campus licenses ($105k), Pro AI subs ($48k), Employer tracks ($32k)',
  },
  {
    year: 'Year 3 (Scale)',
    students: '45,000 active (35 colleges)',
    revenue: 510000,
    expenses: 325000,
    breakdown: 'Campus licenses ($280k), Pro AI subs ($125k), Employer & Workshops ($105k)',
  },
];

// Offline Demo Sample Outputs (used ONLY when Live Gemini AI is unavailable & user activates Demo Mode)
export const DEMO_AI_SAMPLES = {
  discover: {
    summary:
      'Demo Sample Output: Based on your interest in web systems, applied AI, and practical problem solving, you align strongly with product-oriented software engineering roles that combine user interfaces with data.',
    topStrengths: ['Structured Problem Solving', 'Full-Stack Prototyping', 'User-Centric Thinking'],
    earlyCareerTip:
      'Starting in Year 1 or Year 2, ship two small end-to-end projects using SQLite and clean APIs before applying to summer internships.',
    recommendedPaths: [
      {
        roleTitle: 'Full-Stack AI Engineer',
        matchScore: 92,
        whyItFits: 'Combines frontend craftsmanship, backend APIs, and practical LLM integration.',
        starterSkills: ['TypeScript', 'REST APIs', 'SQL Modeling', 'Prompt Engineering'],
      },
      {
        roleTitle: 'Product Software Engineer',
        matchScore: 86,
        whyItFits: 'Focuses on turning ambiguous student or customer pain points into measurable workflows.',
        starterSkills: ['React', 'State Management', 'Testing', 'Analytics'],
      },
      {
        roleTitle: 'Data & Backend Systems Engineer',
        matchScore: 79,
        whyItFits: 'Strong match if you enjoy database schemas, data pipelines, and reliability.',
        starterSkills: ['Python', 'SQL', 'API Security', 'Caching'],
      },
    ],
  },
  roadmap: {
    overview:
      'Demo Sample Output: A balanced 6-week plan designed around a busy college semester (~6 hours/week).',
    milestones: [
      {
        week_number: 1,
        title: 'Master Parameterized SQL & Schema Design',
        description: 'Design normalized tables and write safe queries with foreign keys and indexes.',
        category: 'Data & Storage',
        due_label: 'Week 1',
      },
      {
        week_number: 2,
        title: 'Build Authenticated REST API Endpoints',
        description: 'Add password hashing, validation, and clean error handling in Express or Flask.',
        category: 'Backend',
        due_label: 'Week 2',
      },
      {
        week_number: 3,
        title: 'Add Interactive Chart.js Dashboards',
        description: 'Visualize real database records cleanly with accessible contrast and tabular numbers.',
        category: 'Frontend',
        due_label: 'Week 3',
      },
    ],
  },
  skillGap: {
    readinessSummary:
      'Demo Sample Output: Your core frontend foundation is strong, while Applied AI integration and automated API testing are your highest-leverage growth areas.',
    priorityGaps: [
      {
        skillName: 'LLM Integration & Prompt Design',
        currentLevel: 2,
        requiredLevel: 4,
        whyItMatters: 'Modern product teams expect engineers to structure reliable JSON outputs and handle API fallbacks.',
        recommendedResourceTopic: 'Structured Outputs & Server-Side AI Proxy Architecture',
        practiceTask: 'Build an endpoint that validates JSON schema responses and handles rate limits gracefully.',
      },
      {
        skillName: 'System Design & Testing',
        currentLevel: 2,
        requiredLevel: 4,
        whyItMatters: 'Writing integration tests and explaining trade-offs distinguishes internship finalists.',
        recommendedResourceTopic: 'API Integration Testing & Database Indexing Basics',
        practiceTask: 'Add input validation tests and latency logging to one existing student project.',
      },
    ],
  },
  projects: {
    projects: [
      {
        title: 'Semester Coursework & Internship Readiness Tracker',
        description: 'Full-stack SQLite web app that links university syllabus topics to entry-level job requirements.',
        tech_stack: 'HTML, CSS, JavaScript, SQLite, Chart.js',
        difficulty: 'Intermediate',
        resumeBulletPreview:
          'Built a SQLite-backed student readiness tracker mapping 6 academic modules to industry competencies with live Chart.js analytics.',
      },
      {
        title: 'AI Study Note & Flashcard Extractor',
        description: 'Converts lecture summaries into structured Q&A quizzes stored locally per subject.',
        tech_stack: 'React, Express, Gemini API, SQLite',
        difficulty: 'Intermediate',
        resumeBulletPreview:
          'Engineered a structured quiz generator using server-side Gemini JSON schemas, reducing exam review prep time.',
      },
      {
        title: 'Campus Hackathon Team Matcher',
        description: 'Matches first-year designers and developers by complementary skills for weekend buildathons.',
        tech_stack: 'TypeScript, Tailwind CSS, SQLite',
        difficulty: 'Starter',
        resumeBulletPreview:
          'Designed a skill-matching workflow connecting 30+ student builders into balanced hackathon teams.',
      },
    ],
  },
  resumeFeedback: {
    score: 78,
    summaryFeedback:
      'Demo Sample Output: Your project bullets clearly state what you built. Strengthen your score by quantifying outcomes (users, speedups, or test coverage) and tailoring your headline to your target role.',
    improvedHeadline: 'CS Undergraduate · Full-Stack & Applied AI Builder (React, Python, SQLite)',
    rewrittenBullets: [
      'Built a conflict-free campus study scheduler with Express & SQLite used by 45 peer testers, cutting booking conflicts by 100%.',
      'Developed an interactive Chart.js skill-gap visualizer comparing 6 core engineering competencies against target internship benchmarks.',
      'Implemented secure server-side Gemini AI endpoints with structured JSON schemas and graceful offline demo fallbacks.',
    ],
    checklist: [
      'Lead every bullet with a strong action verb (Built, Engineered, Designed).',
      'Include a measurable outcome or scale indicator in at least 75% of bullets.',
      'Ensure GitHub repository links include clear READMEs and setup instructions.',
    ],
  },
  interviewQuestion: {
    question:
      'Walk me through a full-stack project you built: how did you design the database schema and handle invalid user input?',
    rubricHints: [
      'Explain why you chose your tables and foreign keys.',
      'Mention parameterized SQL queries and server-side validation.',
      'Share one real bug or edge case you solved.',
    ],
    feedback: '',
    score: 0,
    sampleImprovedAnswer: '',
  },
  interviewEval: {
    question: '',
    rubricHints: [],
    feedback:
      'Demo Sample Output: Clear explanation of your architecture and validation flow. Adding one concrete example of how you tested edge cases would make your response stand out even more.',
    score: 81,
    sampleImprovedAnswer:
      'In my scheduler project, I separated users and bookings with a foreign key in SQLite, enforced parameterized queries to prevent injection, and validated overlapping timestamps on the server before returning 409 conflict statuses.',
  },
  agentReply:
    'Demo Sample Output: Looking at your connected CareerOS profile, you have solid frontend momentum. Your highest-impact next step is completing one Applied AI project in Build & Showcase and running a Resume Review so your Readiness Score crosses 80/100.',
};
