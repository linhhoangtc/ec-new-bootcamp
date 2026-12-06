import { DAYS, type Task, type TestId } from "@/lib/curriculum";
import type { HireData } from "@/lib/progress";

type Report = HireData["reports"] extends Map<string, infer R> ? R : never;
type Attempt = HireData["quizzes"][number];
type Test = HireData["tests"] extends Map<string, infer T> ? T : never;
type Practice = HireData["practice"][number];
type DialLog = HireData["dialLogs"][number];

let seq = 1;

/** A hire with nothing done, in a cohort that started on `startDate`. */
export function makeHire(startDate: string, overrides: Partial<HireData> = {}): HireData {
  return {
    user: { id: 1, email: "test@ecnew.test", name: "Nguyễn Thử Nghiệm", role: "hire", passwordHash: "", cohortId: 1, createdAt: new Date() } as HireData["user"],
    cohort: { id: 1, name: "Khóa test", startDate } as HireData["cohort"],
    done: new Set(),
    reports: new Map(),
    quizzes: [],
    reads: new Map(),
    tests: new Map(),
    practice: [],
    submission: null,
    dialLogs: [],
    survey: null,
    notes: [],
    ...overrides,
  };
}

export function report(taskId: string, body: string, status: Report["status"] = "submitted", link: string | null = null): Report {
  return { id: seq++, hireId: 1, taskId, body, link, status, reviewerNote: null, reviewerId: null, submittedAt: new Date(), reviewedAt: null } as Report;
}

export function attempt(quizKey: string, percent: number): Attempt {
  return { id: seq++, hireId: 1, quizKey, correct: 0, total: 12, percent, answers: {}, createdAt: new Date() } as Attempt;
}

export function test(testId: string, passed: boolean, scorecard: Record<string, boolean> | null = null, gradedAt = new Date(), notes: string | null = null): Test {
  return { id: seq++, hireId: 1, testId, passed, notes, scorecard, gradedBy: 2, gradedAt, attempts: 1 } as Test;
}

export function practice(section: string, score: number): Practice {
  return { id: seq++, hireId: 1, section, personaId: "p1", difficulty: "easy", score, feedback: "", transcript: [], createdAt: new Date() } as Practice;
}

export function dialLog(logDate: string, conversations: number, slaLosses = 0, bootcampDay: number | null = null): DialLog {
  return { id: seq++, hireId: 1, logDate, bootcampDay, dials: 60, connects: 20, conversations, nextSteps: 5, closes: 1, slaLosses, notes: null, createdAt: new Date() } as DialLog;
}

/** Satisfy every required task of day `day` on `data`, the way the app would record it. */
export function completeDay(data: HireData, day: number) {
  const d = DAYS.find((x) => x.day === day)!;
  for (const t of d.tasks.filter((x) => x.required)) completeTask(data, t, day);
}

export function completeTask(data: HireData, t: Task, day: number) {
  switch (t.type) {
    case "report":
      data.reports.set(t.id, report(t.id, "x".repeat(t.minChars ?? 0), "approved", t.link === "required" ? "https://example.com/proof" : null));
      break;
    case "quiz":
      data.quizzes.push(attempt(t.quizKey!, 100));
      break;
    case "reads":
      data.reads.set(day, 25);
      break;
    case "practice":
      for (let i = 0; i < (t.sessions ?? 1); i++) data.practice.push(practice(t.section!, 8));
      break;
    case "dials":
    case "check":
      data.done.add(t.id);
      break;
    case "submission":
      data.submission = { id: seq++, hireId: 1, link1: "https://a", link2: "https://b", submittedAt: new Date() } as HireData["submission"];
      break;
    case "test":
      data.tests.set(t.testId!, test(t.testId as TestId, true, {}));
      break;
  }
}
