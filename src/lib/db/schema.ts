import { pgTable, serial, text, integer, boolean, timestamp, jsonb, date, primaryKey } from "drizzle-orm/pg-core";

export const cohorts = pgTable("cohorts", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  startDate: date("start_date").notNull(), // day 0, YYYY-MM-DD (Vietnam time)
});

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  role: text("role").$type<"hire" | "trainer" | "lead">().notNull(),
  passwordHash: text("password_hash").notNull(),
  cohortId: integer("cohort_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const sessions = pgTable("sessions", {
  token: text("token").primaryKey(),
  userId: integer("user_id").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});

export const taskDone = pgTable(
  "task_done",
  {
    hireId: integer("hire_id").notNull(),
    taskId: text("task_id").notNull(),
    doneAt: timestamp("done_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.hireId, t.taskId] })],
);

// A written result for a task. status: submitted → approved, or redo (trainer sent it back).
export const taskReports = pgTable(
  "task_reports",
  {
    hireId: integer("hire_id").notNull(),
    taskId: text("task_id").notNull(),
    body: text("body").notNull(),
    link: text("link"),
    status: text("status").$type<"submitted" | "approved" | "redo">().notNull().default("submitted"),
    reviewerNote: text("reviewer_note"),
    reviewerId: integer("reviewer_id"),
    submittedAt: timestamp("submitted_at", { withTimezone: true }).defaultNow().notNull(),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
  },
  (t) => [primaryKey({ columns: [t.hireId, t.taskId] })],
);

export const quizAttempts = pgTable("quiz_attempts", {
  id: serial("id").primaryKey(),
  hireId: integer("hire_id").notNull(),
  quizKey: text("quiz_key").notNull(),
  correct: integer("correct").notNull(),
  total: integer("total").notNull(),
  percent: integer("percent").notNull(),
  answers: jsonb("answers").$type<Record<string, number>>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const scriptReads = pgTable(
  "script_reads",
  {
    hireId: integer("hire_id").notNull(),
    day: integer("day").notNull(),
    count: integer("count").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.hireId, t.day] })],
);

export const dialLogs = pgTable(
  "dial_logs",
  {
    hireId: integer("hire_id").notNull(),
    logDate: date("log_date").notNull(),
    bootcampDay: integer("bootcamp_day"),
    dials: integer("dials").notNull(),
    connects: integer("connects").notNull(),
    conversations: integer("conversations").notNull(),
    nextSteps: integer("next_steps").notNull(),
    closes: integer("closes").notNull().default(0),
    slaLosses: integer("sla_losses").notNull().default(0),
    note: text("note"),
  },
  (t) => [primaryKey({ columns: [t.hireId, t.logDate] })],
);

export const tests = pgTable(
  "tests",
  {
    hireId: integer("hire_id").notNull(),
    testId: text("test_id").notNull(),
    passed: boolean("passed").notNull(),
    notes: text("notes"),
    scorecard: jsonb("scorecard").$type<Record<string, boolean>>(),
    attempts: integer("attempts").notNull().default(1),
    gradedBy: integer("graded_by").notNull(),
    gradedAt: timestamp("graded_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.hireId, t.testId] })],
);

export const submissions = pgTable("submissions", {
  id: serial("id").primaryKey(),
  hireId: integer("hire_id").notNull(),
  kind: text("kind").notNull(),
  url1: text("url1").notNull(),
  url2: text("url2").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type Transcript = { role: "ec" | "parent"; text: string }[];
export type PracticeFeedback = {
  score: number;
  rows: { area: string; pass: boolean; comment: string }[];
  oneFix: string;
  strength: string;
};

export const practiceSessions = pgTable("practice_sessions", {
  id: serial("id").primaryKey(),
  hireId: integer("hire_id").notNull(),
  persona: text("persona").notNull(),
  section: text("section").notNull(),
  difficulty: text("difficulty").notNull(),
  transcript: jsonb("transcript").$type<Transcript>().notNull(),
  score: integer("score").notNull(),
  feedback: jsonb("feedback").$type<PracticeFeedback>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const feedbackNotes = pgTable("feedback_notes", {
  id: serial("id").primaryKey(),
  hireId: integer("hire_id").notNull(),
  authorId: integer("author_id").notNull(),
  body: text("body").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const surveys = pgTable("surveys", {
  hireId: integer("hire_id").primaryKey(),
  answers: jsonb("answers").$type<Record<string, string>>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// Same tables as plain SQL, applied idempotently on startup (works on PGlite and Postgres).
export const DDL = `
create table if not exists cohorts (id serial primary key, name text not null, start_date date not null);
create table if not exists users (id serial primary key, email text not null unique, name text not null, role text not null, password_hash text not null, cohort_id integer, created_at timestamptz not null default now());
create table if not exists sessions (token text primary key, user_id integer not null, expires_at timestamptz not null);
create table if not exists task_done (hire_id integer not null, task_id text not null, done_at timestamptz not null default now(), primary key (hire_id, task_id));
create table if not exists task_reports (hire_id integer not null, task_id text not null, body text not null, link text, status text not null default 'submitted', reviewer_note text, reviewer_id integer, submitted_at timestamptz not null default now(), reviewed_at timestamptz, primary key (hire_id, task_id));
create table if not exists quiz_attempts (id serial primary key, hire_id integer not null, quiz_key text not null, correct integer not null, total integer not null, percent integer not null, answers jsonb not null, created_at timestamptz not null default now());
create table if not exists script_reads (hire_id integer not null, day integer not null, count integer not null default 0, primary key (hire_id, day));
create table if not exists dial_logs (hire_id integer not null, log_date date not null, bootcamp_day integer, dials integer not null, connects integer not null, conversations integer not null, next_steps integer not null, closes integer not null default 0, sla_losses integer not null default 0, note text, primary key (hire_id, log_date));
create table if not exists tests (hire_id integer not null, test_id text not null, passed boolean not null, notes text, scorecard jsonb, attempts integer not null default 1, graded_by integer not null, graded_at timestamptz not null default now(), primary key (hire_id, test_id));
create table if not exists submissions (id serial primary key, hire_id integer not null, kind text not null, url1 text not null, url2 text not null, created_at timestamptz not null default now());
create table if not exists practice_sessions (id serial primary key, hire_id integer not null, persona text not null, section text not null, difficulty text not null, transcript jsonb not null, score integer not null, feedback jsonb not null, created_at timestamptz not null default now());
create table if not exists feedback_notes (id serial primary key, hire_id integer not null, author_id integer not null, body text not null, created_at timestamptz not null default now());
create table if not exists surveys (hire_id integer primary key, answers jsonb not null, created_at timestamptz not null default now());
`;
