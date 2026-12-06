# EC New Bootcamp (TeenCare)

The 5-day EC New telesales bootcamp as a learning platform, in Vietnamese. Built from the "TeenCare EC New Telesales Bootcamp" doc.

## What it does

- **New hires** (`/hoc-vien`): today's tasks, the 5-day map, the script section for the day, a script-read counter (25/day), daily dial logs, call submissions, and the day-6 survey. A day opens only when the previous day's required tasks are done **and** its role-play test is passed, and never ahead of the cohort calendar.
- **Coach Mai**: a guided intro on first login, then the single next action and time-based nudges on every visit (rule-based, no AI needed). "Hỏi Coach Mai" is an AI chat that knows the script and the hire's progress.
- **AI parent** (`/hoc-vien/luyen-tap`): role-play with 3 parent personas (easy/hard), scored against the script with one thing to fix. Sessions scoring 7/10 or more count toward the day.
- **Trainer** (`/trainer`): what to grade today, role-play tests #1–#2 (pass/fail, a note is required on fail), the 9-row graduation scorecard, notes to the hire, and private day-6 survey answers.
- **Sales lead** (`/lead`): status counts, decisions to make (coaching plan, cut, celebrate a gate), bootcamp progress, post-graduation ramp gates, and factory metrics (graduation yield, first-try pass rate per gate, most-failed scorecard rows, quiz averages per day). `/quan-tri` manages cohorts, accounts and passwords.
- **Quizzes** (`/hoc-vien/quiz/[day]`): auto-graded from `content/quizzes/*.json`. Day 0 is the entry quiz (≥85% to start the bootcamp); days 1–5 are quick checks (≥80%). Unlimited retakes, best score counts, every attempt stored; trainers see scores.
- **Scorecards**: every trainer-graded test (role-play #1, #2, graduation) is a row scorecard of observable behaviours (`TEST_ROWS`), so grading is consistent across trainers. Rows map to the nine competencies, which power the readiness panel on both the rep's and the trainer's pages.
- **Lessons** (`/hoc-vien/bai-hoc/[day]`, `/trainer/giao-an/[day]`): Markdown from `content/lessons/`, with `{{illustration:<id>}}` markers rendered as SVG illustrations and a slides mode (`…/slides`) for presenting. Each task links to its section of the lesson.

Brand: the TeenCare brand system (amber `#FFAC08` on cream `#FFFAEF`, Inter, pill CTA with the vertical `#FFBD39→#FFAC08` gradient, 24px cards, the original `logo.svg` and mascot from `public/brand/`). Tokens live in `src/app/globals.css`; lesson illustrations in `src/components/illustrations/` use the same palette.

Curriculum, tests, scorecard, script and ramp rules live in `src/lib/curriculum.ts`. Coach rules are in `src/lib/coach.ts`. Personas are in `src/lib/personas.ts`.

## Run locally

```bash
npm install
cp .env.example .env.local   # set SEED_PASSWORD; add AI_GATEWAY_API_KEY for the AI features
npm run dev
```

The database is an embedded Postgres in `./.data` (created on first run, with demo accounts `trainer@`, `lead@`, `an@`, `binh@`, `chau@`, `dung@` `ecnew.test`, all using `SEED_PASSWORD`). Delete `./.data` to start over.

## Deploy

Set `DATABASE_URL` to any Postgres (Supabase or Neon free tier), `SEED_DEMO=false`, and `AI_GATEWAY_API_KEY` (or deploy on Vercel, where AI Gateway authenticates automatically). Tables are created on first start.

## Still to fill in

- The word-for-word Vietnamese script (`SCRIPT` in `curriculum.ts`), packages and prices.
- Ramp targets (close rate, revenue) marked TBC in the doc.
- Real accounts: there is no sign-up page yet; add users directly in the database or ask for an admin screen.
- Messages outside the app (Zalo, email) for Coach Mai's nudges.
