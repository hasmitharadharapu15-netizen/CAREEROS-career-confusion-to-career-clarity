CareerOS
Your personal AI career companion, from career confusion to career clarity.
CareerOS is one connected platform for college students, from Year 1 onwards. It brings career discovery, roadmaps, skill gaps, projects, professional identity, opportunities and an AI Career Agent into a single workspace, so a student always knows the next step.
Built for PromptWars x InTheLoop (Google for Developers x Hack2skill) at ACE Engineering College.
The problem
Most students don't know which career fits them, what to learn next, or how to prove their skills. The advice and tools they find are scattered across many apps, and none of them remember the student's progress.
What CareerOS does
Module	What the student gets
Discover	Answers a short profile (degree, year, interests, strengths, work style) and gets 3 realistic career paths with a match score and starter skills
Roadmap	A step-by-step learning roadmap for the chosen role, which they can edit and track
Learn & Skill Gap	Compares their current skills with the target role and shows what is missing
Projects Showcase	AI-suggested portfolio projects that fit their target role, plus a place to track their own
Identity	Builds their professional profile, with AI feedback on their resume
Opportunities	Tracks internships and job applications in one place
Jobs & Interview	AI mock interview practice for the target role
Career Agent	A chat assistant that knows the student's whole workspace and answers "what should I do next?"
The Demo Workspace button loads a sample student so judges can try everything without signing up.
Tech stack
Frontend: React 19, TypeScript, Vite, Tailwind CSS, Motion, Chart.js
Backend: Node.js + Express (`server.ts`)
AI: Google Gemini via the `@google/genai` SDK, with structured JSON responses. All Gemini calls run on the server, so the API key never reaches the browser.
Database: SQLite (`better-sqlite3`)
Auth: email + password (scrypt-hashed), signed session tokens
Built with: Google AI Studio
Run it locally
```bash
npm install
cp .env.example .env      # then put your Gemini API key in GEMINI_API_KEY
npm run dev               # opens on http://localhost:3000
```
Project structure
```
server.ts                  Express API + routes
src/server/gemini.ts       All Gemini prompts (discover, roadmap, skill gap, projects, resume, interview, agent)
src/server/db.ts           SQLite schema + demo data
src/server/auth.ts         Session tokens
src/components/            Landing page, workspace shell, auth, charts
src/components/modules/    The 8 CareerOS modules
```
Team
Hasmitha Radharapu, ACE Engineering College
