"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { assertRole, signIn, signOut, getCurrentUser, homeFor } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { ALL_TASKS, DAYS, TESTS, TEST_ROWS, type TestId } from "@/lib/curriculum";
import { readQuiz, grade, isQuizKey } from "@/lib/quizzes";
import { loadHire, computeProgress } from "@/lib/progress";
import { dayKey } from "@/lib/time";
import { TOUR_TASK_ID } from "@/lib/coach";

// `values` echoes what was submitted so a form can keep the user's input after an error.
export type FormState = { error?: string; ok?: string; values?: Record<string, string> } | undefined;

// ---------- auth ----------

export async function loginAction(_: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "");
  const password = String(form.get("password") ?? "");
  if (!(await signIn(email, password))) return { error: "Email hoặc mật khẩu không đúng." };
  const user = await getCurrentUser();
  redirect(homeFor(user!.role));
}

export async function logoutAction() {
  await signOut();
  redirect("/login");
}

// ---------- new hire ----------

// A hire can only act on tasks of a day that is open to them.
async function assertDayOpen(hireId: number, day: number) {
  const data = await loadHire(hireId);
  if (!data) throw new Error("Không tìm thấy học viên.");
  const p = computeProgress(data);
  if (day > p.unlockedDay || day > Math.max(p.calendarDay, 0)) throw new Error("Ngày này chưa mở.");
}

export async function toggleTask(form: FormData) {
  const user = await assertRole("hire");
  const taskId = String(form.get("taskId"));
  const task = ALL_TASKS.find((t) => t.id === taskId);
  if (!task || task.type !== "check") throw new Error("Việc không hợp lệ.");
  await assertDayOpen(user.id, task.day);
  const db = await getDb();
  const where = and(eq(schema.taskDone.hireId, user.id), eq(schema.taskDone.taskId, taskId));
  const [existing] = await db.select().from(schema.taskDone).where(where);
  if (existing) await db.delete(schema.taskDone).where(where);
  else await db.insert(schema.taskDone).values({ hireId: user.id, taskId });
  revalidatePath("/hoc-vien");
}

export async function submitReport(_: FormState, form: FormData): Promise<FormState> {
  const user = await assertRole("hire");
  const taskId = String(form.get("taskId") ?? "");
  const body = String(form.get("body") ?? "").trim().slice(0, 5000);
  const link = String(form.get("link") ?? "").trim().slice(0, 1000) || null;
  const values = { body, link: link ?? "" };
  const task = ALL_TASKS.find((t) => t.id === taskId);
  if (!task || task.type !== "report") return { error: "Việc không hợp lệ.", values };
  await assertDayOpen(user.id, task.day);
  const min = task.minChars ?? 0;
  if (body.length < min) return { error: `Viết thêm một chút: cần ít nhất ${min} ký tự (hiện có ${body.length}).`, values };
  if (task.link === "required" && !link) return { error: `Cần ${task.linkLabel ?? "link"}.`, values };
  if (link && !/^https?:\/\/\S+/.test(link)) return { error: "Link phải bắt đầu bằng http:// hoặc https://", values };
  const db = await getDb();
  const row = { hireId: user.id, taskId, body, link, status: "submitted" as const, reviewerNote: null, reviewerId: null, submittedAt: new Date(), reviewedAt: null };
  await db
    .insert(schema.taskReports)
    .values(row)
    .onConflictDoUpdate({ target: [schema.taskReports.hireId, schema.taskReports.taskId], set: row });
  revalidatePath("/hoc-vien");
  return { ok: "Đã nộp. Trainer sẽ xem và có thể yêu cầu làm lại." };
}

export async function reviewReport(_: FormState, form: FormData): Promise<FormState> {
  const reviewer = await assertRole("trainer", "lead");
  const hireId = Number(form.get("hireId"));
  const taskId = String(form.get("taskId") ?? "");
  const decision = form.get("decision") === "approve" ? "approved" : "redo";
  const note = String(form.get("note") ?? "").trim().slice(0, 2000) || null;
  if (decision === "redo" && !note) return { error: "Ghi rõ cần làm lại điều gì (cụ thể, quan sát được)." };
  const db = await getDb();
  const where = and(eq(schema.taskReports.hireId, hireId), eq(schema.taskReports.taskId, taskId));
  const [existing] = await db.select().from(schema.taskReports).where(where);
  if (!existing) return { error: "Không tìm thấy báo cáo." };
  await db.update(schema.taskReports).set({ status: decision, reviewerNote: note, reviewerId: reviewer.id, reviewedAt: new Date() }).where(where);
  revalidatePath(`/trainer/${hireId}`);
  revalidatePath("/trainer");
  return { ok: decision === "approved" ? "Đã duyệt." : "Đã gửi lại cho học viên làm lại." };
}

export async function finishTour() {
  const user = await assertRole("hire");
  const db = await getDb();
  await db.insert(schema.taskDone).values({ hireId: user.id, taskId: TOUR_TASK_ID }).onConflictDoNothing();
  revalidatePath("/hoc-vien");
}

export async function addReads(form: FormData) {
  const user = await assertRole("hire");
  const day = Number(form.get("day"));
  const n = Math.max(-5, Math.min(5, Number(form.get("n") ?? 1)));
  await assertDayOpen(user.id, day);
  const db = await getDb();
  await db
    .insert(schema.scriptReads)
    .values({ hireId: user.id, day, count: Math.max(0, n) })
    .onConflictDoUpdate({
      target: [schema.scriptReads.hireId, schema.scriptReads.day],
      set: { count: sql`greatest(0, ${schema.scriptReads.count} + ${n})` },
    });
  revalidatePath("/hoc-vien");
}

const DialLog = z.object({
  dials: z.coerce.number().int().min(0).max(500),
  connects: z.coerce.number().int().min(0).max(300),
  conversations: z.coerce.number().int().min(0).max(300),
  nextSteps: z.coerce.number().int().min(0).max(300),
  closes: z.coerce.number().int().min(0).max(100).default(0),
  slaLosses: z.coerce.number().int().min(0).max(100).default(0),
  note: z.string().max(1000).optional(),
});

export async function logDials(_: FormState, form: FormData): Promise<FormState> {
  const user = await assertRole("hire");
  const raw = Object.fromEntries([...form.entries()].map(([k, x]) => [k, String(x)]));
  const parsed = DialLog.safeParse(raw);
  if (!parsed.success) return { error: "Kiểm tra lại các con số.", values: raw };
  const v = parsed.data;
  if (v.connects > v.dials || v.conversations > v.connects)
    return { error: "Kết nối không thể nhiều hơn số cuộc gọi; hội thoại không thể nhiều hơn kết nối.", values: raw };
  const rawDay = form.get("bootcampDay");
  const bootcampDay = rawDay === null || rawDay === "" ? null : Number(rawDay);
  if (bootcampDay !== null) await assertDayOpen(user.id, bootcampDay);
  const db = await getDb();
  const logDate = dayKey();
  const values = { hireId: user.id, logDate, bootcampDay, ...v, note: v.note ?? null };
  await db
    .insert(schema.dialLogs)
    .values(values)
    .onConflictDoUpdate({ target: [schema.dialLogs.hireId, schema.dialLogs.logDate], set: values });
  if (bootcampDay !== null) {
    const task = DAYS.find((d) => d.day === bootcampDay)?.tasks.find((t) => t.type === "dials");
    if (task) await db.insert(schema.taskDone).values({ hireId: user.id, taskId: task.id }).onConflictDoNothing();
  }
  revalidatePath("/hoc-vien");
  return { ok: "Đã lưu nhật ký gọi hôm nay." };
}

export async function submitCalls(_: FormState, form: FormData): Promise<FormState> {
  const user = await assertRole("hire");
  const url = z.string().url("Link không hợp lệ.");
  const a = url.safeParse(String(form.get("url1") ?? ""));
  const b = url.safeParse(String(form.get("url2") ?? ""));
  if (!a.success || !b.success) return { error: "Dán 2 link ghi âm hợp lệ (bắt đầu bằng https://)." };
  await assertDayOpen(user.id, 6);
  const db = await getDb();
  await db.insert(schema.submissions).values({ hireId: user.id, kind: "grad_calls", url1: a.data, url2: b.data });
  revalidatePath("/hoc-vien");
  return { ok: "Đã nộp 2 cuộc gọi cho trainer." };
}

export async function submitSurvey(_: FormState, form: FormData): Promise<FormState> {
  const user = await assertRole("hire");
  const keys = ["start1", "start2", "stop", "continue1", "continue2"];
  const answers = Object.fromEntries(keys.map((k) => [k, String(form.get(k) ?? "").trim().slice(0, 2000)]));
  if (keys.some((k) => !answers[k])) return { error: "Trả lời cả 5 câu nhé." };
  const db = await getDb();
  await db.insert(schema.surveys).values({ hireId: user.id, answers }).onConflictDoUpdate({ target: schema.surveys.hireId, set: { answers } });
  revalidatePath("/hoc-vien");
  return { ok: "Cảm ơn bạn. Chỉ trainer đọc câu trả lời này." };
}

// ---------- trainer / lead ----------

export async function gradeTest(_: FormState, form: FormData): Promise<FormState> {
  const grader = await assertRole("trainer", "lead");
  const hireId = Number(form.get("hireId"));
  const testId = String(form.get("testId")) as TestId | "gate1" | "gate2";
  const notes = String(form.get("notes") ?? "").trim() || null;
  const db = await getDb();

  let passed: boolean;
  let scorecard: Record<string, boolean> | null = null;
  const rows = testId in TEST_ROWS ? TEST_ROWS[testId as TestId] : null;
  if (rows) {
    scorecard = Object.fromEntries(rows.map((r) => [r.id, form.get(`row-${r.id}`) === "on"]));
    passed = Object.values(scorecard).every(Boolean);
  } else if (testId === "gate1" || testId === "gate2") {
    passed = form.get("passed") === "yes";
  } else return { error: "Bài test không hợp lệ." };
  if (!passed && !notes) return { error: "Khi không đạt, ghi rõ hành vi cần sửa (quan sát được) để học viên luyện." };

  const where = and(eq(schema.tests.hireId, hireId), eq(schema.tests.testId, testId));
  const [prev] = await db.select().from(schema.tests).where(where);
  const values = { hireId, testId, passed, notes, scorecard, gradedBy: grader.id, gradedAt: new Date(), attempts: (prev?.attempts ?? 0) + 1 };
  if (prev) await db.update(schema.tests).set(values).where(where);
  else await db.insert(schema.tests).values(values);
  revalidatePath(`/trainer/${hireId}`);
  revalidatePath("/trainer");
  revalidatePath("/lead");
  return { ok: passed ? "Đã ghi: ĐẠT." : "Đã ghi: CHƯA ĐẠT. Học viên sẽ thấy ghi chú của bạn." };
}

export type QuizResult = { percent: number; correct: number; total: number; passed: boolean; passPercent: number; perQuestion: { id: string; chosen: number; correct: number; ok: boolean; explanation: string }[] };
export type QuizState = { error?: string; result?: QuizResult } | undefined;

export async function submitQuiz(_: QuizState, form: FormData): Promise<QuizState> {
  const user = await assertRole("hire");
  const key = String(form.get("quizKey") ?? "");
  if (!isQuizKey(key)) return { error: "Bài kiểm tra không hợp lệ." };
  const task = ALL_TASKS.find((t) => t.type === "quiz" && t.quizKey === key);
  if (!task) return { error: "Bài kiểm tra không hợp lệ." };
  await assertDayOpen(user.id, task.day);
  const quiz = await readQuiz(key);
  if (!quiz) return { error: "Chưa có nội dung bài kiểm tra." };
  const answers: Record<string, number> = {};
  for (const q of quiz.questions) {
    const v = form.get(`q-${q.id}`);
    if (v === null || v === "") return { error: "Trả lời hết các câu rồi nộp nhé." };
    answers[q.id] = Number(v);
  }
  const r = grade(quiz, answers);
  const db = await getDb();
  await db.insert(schema.quizAttempts).values({ hireId: user.id, quizKey: key, correct: r.correct, total: r.total, percent: r.percent, answers });
  revalidatePath("/hoc-vien");
  return { result: { ...r, passPercent: quiz.passPercent } };
}

export async function addNote(_: FormState, form: FormData): Promise<FormState> {
  const author = await assertRole("trainer", "lead");
  const hireId = Number(form.get("hireId"));
  const body = String(form.get("body") ?? "").trim();
  if (!body) return { error: "Ghi chú trống." };
  const db = await getDb();
  await db.insert(schema.feedbackNotes).values({ hireId, authorId: author.id, body: body.slice(0, 2000) });
  revalidatePath(`/trainer/${hireId}`);
  return { ok: "Đã lưu ghi chú." };
}
