import "server-only";
import { eq, inArray } from "drizzle-orm";
import { getDb, schema } from "./db";
import { DAYS, READS_PER_DAY, PRACTICE_PASS_SCORE, BOOTCAMP_DAYS, RAMP, GRAD_ROWS, TEST_ROWS, SECTION_COMPETENCY, type Task, type TestId, type CompetencyId, type Section } from "./curriculum";
import { addDays, dayKey, daysBetween } from "./time";

export type HireData = {
  user: typeof schema.users.$inferSelect;
  cohort: typeof schema.cohorts.$inferSelect | null;
  done: Set<string>;
  reports: Map<string, typeof schema.taskReports.$inferSelect>;
  quizzes: (typeof schema.quizAttempts.$inferSelect)[]; // all attempts, newest first
  reads: Map<number, number>;
  tests: Map<string, typeof schema.tests.$inferSelect>;
  practice: (typeof schema.practiceSessions.$inferSelect)[];
  submission: typeof schema.submissions.$inferSelect | null;
  dialLogs: (typeof schema.dialLogs.$inferSelect)[];
  survey: typeof schema.surveys.$inferSelect | null;
  notes: (typeof schema.feedbackNotes.$inferSelect)[];
};

export type Status = "on_track" | "behind" | "blocked" | "graduated" | "not_started";

export type Progress = {
  calendarDay: number; // days since cohort day 0 (Vietnam time)
  unlockedDay: number; // first day not yet complete; 8 = graduated
  activeDay: number; // the day to show as "today"
  aheadOfCalendar: boolean; // finished today's work, next day opens tomorrow
  status: Status;
  blockedBy: { testId: TestId; notes: string | null } | null;
  daysBehind: number;
  completedTasks: number;
  totalTasks: number;
  readsToday: number;
  avgPracticeScore: number | null;
  windowDay: number; // day N of the 60-day performance window
  ramp: RampProgress | null;
};

export type RampProgress = {
  gate1QualifyingDays: number;
  gate1Passed: boolean;
  gate2Passed: boolean;
  last7: (typeof schema.dialLogs.$inferSelect)[];
};

export async function loadHire(hireId: number): Promise<HireData | null> {
  const all = await loadHires([hireId]);
  return all[0] ?? null;
}

export async function loadHires(hireIds: number[]): Promise<HireData[]> {
  if (hireIds.length === 0) return [];
  const db = await getDb();
  const [users, cohorts, done, reads, tests, practice, subs, logs, surveys, notes, reports, quizzes] = await Promise.all([
    db.select().from(schema.users).where(inArray(schema.users.id, hireIds)),
    db.select().from(schema.cohorts),
    db.select().from(schema.taskDone).where(inArray(schema.taskDone.hireId, hireIds)),
    db.select().from(schema.scriptReads).where(inArray(schema.scriptReads.hireId, hireIds)),
    db.select().from(schema.tests).where(inArray(schema.tests.hireId, hireIds)),
    db.select().from(schema.practiceSessions).where(inArray(schema.practiceSessions.hireId, hireIds)),
    db.select().from(schema.submissions).where(inArray(schema.submissions.hireId, hireIds)),
    db.select().from(schema.dialLogs).where(inArray(schema.dialLogs.hireId, hireIds)),
    db.select().from(schema.surveys).where(inArray(schema.surveys.hireId, hireIds)),
    db.select().from(schema.feedbackNotes).where(inArray(schema.feedbackNotes.hireId, hireIds)),
    db.select().from(schema.taskReports).where(inArray(schema.taskReports.hireId, hireIds)),
    db.select().from(schema.quizAttempts).where(inArray(schema.quizAttempts.hireId, hireIds)),
  ]);
  return users.map((user) => ({
    user,
    cohort: cohorts.find((c) => c.id === user.cohortId) ?? null,
    done: new Set(done.filter((d) => d.hireId === user.id).map((d) => d.taskId)),
    reports: new Map(reports.filter((r) => r.hireId === user.id).map((r) => [r.taskId, r])),
    quizzes: quizzes.filter((q) => q.hireId === user.id).sort((a, b) => +b.createdAt - +a.createdAt),
    reads: new Map(reads.filter((r) => r.hireId === user.id).map((r) => [r.day, r.count])),
    tests: new Map(tests.filter((t) => t.hireId === user.id).map((t) => [t.testId, t])),
    practice: practice.filter((p) => p.hireId === user.id).sort((a, b) => +b.createdAt - +a.createdAt),
    submission: subs.filter((s) => s.hireId === user.id).at(-1) ?? null,
    dialLogs: logs.filter((l) => l.hireId === user.id).sort((a, b) => (a.logDate < b.logDate ? 1 : -1)),
    survey: surveys.find((s) => s.hireId === user.id) ?? null,
    notes: notes.filter((n) => n.hireId === user.id).sort((a, b) => +b.createdAt - +a.createdAt),
  }));
}

export async function hiresInCohorts(): Promise<HireData[]> {
  const db = await getDb();
  const rows = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.role, "hire"));
  return loadHires(rows.map((r) => r.id));
}

export function practicePassedCount(data: HireData, task: Task): number {
  return data.practice.filter((p) => p.section === task.section && p.score >= PRACTICE_PASS_SCORE).length;
}

export function taskComplete(data: HireData, task: Task & { day?: number }, day: number): boolean {
  switch (task.type) {
    case "check":
    case "dials":
      return data.done.has(task.id);
    case "report":
      return reportAccepted(data, task);
    case "quiz":
      return (quizBest(data, task.quizKey!)?.percent ?? -1) >= (task.passPercent ?? 100);
    case "reads":
      return (data.reads.get(day) ?? 0) >= READS_PER_DAY;
    case "practice":
      return practicePassedCount(data, task) >= (task.sessions ?? 1);
    case "submission":
      return data.submission !== null;
    case "test":
      return data.tests.get(task.testId!)?.passed === true;
  }
}

// A written result counts once it is long enough, has its link when one is required,
// and the trainer has not sent it back.
export function reportAccepted(data: HireData, task: Task): boolean {
  const r = data.reports.get(task.id);
  if (!r || r.status === "redo") return false;
  if (r.body.trim().length < (task.minChars ?? 0)) return false;
  if (task.link === "required" && !r.link) return false;
  return true;
}

export function quizBest(data: HireData, quizKey: string) {
  return data.quizzes.filter((q) => q.quizKey === quizKey).sort((a, b) => b.percent - a.percent)[0] ?? null;
}

// Readiness per competency: what the latest trainer test says, and the best AI-practice score.
export type Readiness = { id: CompetencyId; area: string; tested: "pass" | "fail" | null; testedIn: TestId | null; practiceBest: number | null };

export function computeReadiness(data: HireData): Readiness[] {
  return GRAD_ROWS.map((row) => {
    const id = row.id as CompetencyId;
    let tested: Readiness["tested"] = null;
    let testedIn: TestId | null = null;
    let latest = 0;
    for (const t of data.tests.values()) {
      const rows = TEST_ROWS[t.testId as TestId];
      if (!rows || !t.scorecard) continue;
      const mine = rows.filter((r) => r.competency === id);
      if (mine.length === 0 || +t.gradedAt < latest) continue;
      latest = +t.gradedAt;
      testedIn = t.testId as TestId;
      tested = mine.every((r) => t.scorecard![r.id]) ? "pass" : "fail";
    }
    const scores = data.practice.filter((p) => SECTION_COMPETENCY[p.section as Section]?.includes(id)).map((p) => p.score);
    return { id, area: row.area, tested, testedIn, practiceBest: scores.length ? Math.max(...scores) : null };
  });
}

export function pendingReviews(data: HireData): number {
  return [...data.reports.values()].filter((r) => r.status === "submitted").length;
}

export function dayComplete(data: HireData, day: number): boolean {
  const d = DAYS.find((x) => x.day === day);
  if (!d) return true;
  return d.tasks.filter((t) => t.required).every((t) => taskComplete(data, t, day));
}

export function computeProgress(data: HireData, today: string = dayKey()): Progress {
  const start = data.cohort?.startDate ?? today;
  const calendarDay = daysBetween(start, today);
  let unlockedDay = 0;
  while (unlockedDay <= BOOTCAMP_DAYS && dayComplete(data, unlockedDay)) unlockedDay++;
  const graduated = unlockedDay > BOOTCAMP_DAYS;
  const calDay = Math.max(calendarDay, 0);
  const activeDay = graduated ? BOOTCAMP_DAYS + 1 : Math.min(unlockedDay, Math.max(calDay, 0));
  const aheadOfCalendar = !graduated && unlockedDay > calDay;

  // A failed test on the day being worked on blocks progress until a retake passes.
  let blockedBy: Progress["blockedBy"] = null;
  if (!graduated) {
    const gate = DAYS.find((d) => d.day === unlockedDay)?.tasks.find((t) => t.type === "test");
    const result = gate?.testId ? data.tests.get(gate.testId) : undefined;
    if (gate?.testId && result && !result.passed) blockedBy = { testId: gate.testId, notes: result.notes };
  }

  const daysBehind = graduated ? 0 : Math.max(0, Math.min(calDay, BOOTCAMP_DAYS + 3) - unlockedDay);
  let status: Status = "on_track";
  if (calendarDay < 0) status = "not_started";
  else if (graduated) status = "graduated";
  else if (blockedBy) status = "blocked";
  else if (daysBehind > 0) status = "behind";

  const allTasks = DAYS.flatMap((d) => d.tasks.filter((t) => t.required).map((t) => ({ t, day: d.day })));
  const completedTasks = allTasks.filter(({ t, day }) => taskComplete(data, t, day)).length;
  const scores = data.practice.map((p) => p.score);

  return {
    calendarDay,
    unlockedDay,
    activeDay,
    aheadOfCalendar,
    status,
    blockedBy,
    daysBehind,
    completedTasks,
    totalTasks: allTasks.length,
    readsToday: data.reads.get(Math.min(activeDay, BOOTCAMP_DAYS)) ?? 0,
    avgPracticeScore: scores.length ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10 : null,
    windowDay: Math.max(calendarDay, 0),
    ramp: graduated ? computeRamp(data, today) : null,
  };
}

export function computeRamp(data: HireData, today: string): RampProgress {
  const from = addDays(today, -7);
  const last7 = data.dialLogs.filter((l) => l.logDate > from && l.logDate <= today && l.bootcampDay === null);
  const qualifying = last7.filter((l) => l.conversations >= RAMP.gate1.minConversations && l.slaLosses === 0).length;
  const gate1Passed = data.tests.get("gate1")?.passed === true || qualifying >= RAMP.gate1.daysNeeded;
  return { gate1QualifyingDays: qualifying, gate1Passed, gate2Passed: data.tests.get("gate2")?.passed === true, last7 };
}

export const STATUS_LABEL: Record<Status, string> = {
  on_track: "Đúng tiến độ",
  behind: "Chậm tiến độ",
  blocked: "Bị chặn ở cổng",
  graduated: "Đã tốt nghiệp",
  not_started: "Chưa bắt đầu",
};
