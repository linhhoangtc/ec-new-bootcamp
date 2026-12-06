import bcrypt from "bcryptjs";
import { DAYS, READS_PER_DAY, GRAD_ROWS, TEST_ROWS } from "../curriculum";
import { addDays, dayKey } from "../time";
import * as s from "./schema";
import type { DB } from "./index";

// Demo data so every view has something to show on first run.
// Accounts and their password come from SEED_PASSWORD in .env.local (see .env.example).
export async function seedDemo(db: DB) {
  const password = process.env.SEED_PASSWORD;
  if (!password) {
    console.warn("[seed] SEED_PASSWORD is not set; skipping demo accounts.");
    return;
  }
  const hash = await bcrypt.hash(password, 10);
  const today = dayKey();

  const [current] = await db.insert(s.cohorts).values({ name: "Khóa EC New #2", startDate: addDays(today, -3) }).returning();
  const [past] = await db.insert(s.cohorts).values({ name: "Khóa EC New #1", startDate: addDays(today, -14) }).returning();

  const [trainer] = await db
    .insert(s.users)
    .values({ email: "trainer@ecnew.test", name: "Trainer Hương", role: "trainer", passwordHash: hash })
    .returning();
  await db.insert(s.users).values({ email: "lead@ecnew.test", name: "Sales Lead Tuấn", role: "lead", passwordHash: hash });

  const hires = await db
    .insert(s.users)
    .values([
      { email: "an@ecnew.test", name: "Nguyễn Văn An", role: "hire", passwordHash: hash, cohortId: current.id },
      { email: "binh@ecnew.test", name: "Trần Thị Bình", role: "hire", passwordHash: hash, cohortId: current.id },
      { email: "chau@ecnew.test", name: "Lê Minh Châu", role: "hire", passwordHash: hash, cohortId: current.id },
      { email: "dung@ecnew.test", name: "Phạm Thu Dung", role: "hire", passwordHash: hash, cohortId: past.id },
    ])
    .returning();
  const [an, binh, chau, dung] = hires;

  const completeDays = async (hireId: number, upTo: number) => {
    for (const d of DAYS.filter((x) => x.day <= upTo)) {
      for (const t of d.tasks) {
        if (t.type === "check" || t.type === "dials") await db.insert(s.taskDone).values({ hireId, taskId: t.id }).onConflictDoNothing();
        if (t.type === "report") {
          const sample = `Bài nộp mẫu cho "${t.title}". Phụ huynh lo con dùng điện thoại nhiều và thiếu động lực; EC đào sâu bằng câu hỏi "mẹ kể cô nghe một ví dụ gần đây" rồi tóm tắt lại để mẹ xác nhận. `;
          await db
            .insert(s.taskReports)
            .values({ hireId, taskId: t.id, body: sample.repeat(Math.ceil((t.minChars ?? 0) / sample.length) || 1), link: t.link === "required" ? "https://example.com/recording" : null, status: "approved", reviewerId: trainer.id, reviewedAt: new Date() })
            .onConflictDoNothing();
        }
        if (t.type === "reads") await db.insert(s.scriptReads).values({ hireId, day: d.day, count: READS_PER_DAY }).onConflictDoNothing();
        if (t.type === "practice") {
          for (let i = 0; i < (t.sessions ?? 1); i++) {
            await db.insert(s.practiceSessions).values({
              hireId,
              persona: "lan",
              section: t.section!,
              difficulty: "easy",
              transcript: [
                { role: "ec", text: "Chào chị Lan, em là EC từ TeenCare..." },
                { role: "parent", text: "Ừ, em nói đi." },
              ],
              score: 8,
              feedback: { score: 8, rows: [], oneFix: "Tóm tắt trước khi giới thiệu.", strength: "Mở đầu gọn, rõ." },
            });
          }
        }
        if (t.type === "test" && t.testId && t.testId !== "grad")
          await db
            .insert(s.tests)
            .values({ hireId, testId: t.testId, passed: true, gradedBy: trainer.id, notes: "Đạt.", scorecard: Object.fromEntries(TEST_ROWS[t.testId].map((r) => [r.id, true])) })
            .onConflictDoNothing();
        if (t.type === "quiz")
          await db.insert(s.quizAttempts).values([
            { hireId, quizKey: t.quizKey!, correct: 9, total: 12, percent: 75, answers: {} },
            { hireId, quizKey: t.quizKey!, correct: 11, total: 12, percent: 92, answers: {} },
          ]);
        if (t.type === "submission")
          await db.insert(s.submissions).values({ hireId, kind: "grad_calls", url1: "https://example.com/call-1", url2: "https://example.com/call-2" });
      }
    }
  };

  // An: on track, finished days 0–2, part-way through day 3.
  await completeDays(an.id, 2);
  await db.insert(s.taskReports).values([
    { hireId: an.id, taskId: "d3-learn", status: "submitted", body: "1. Giới thiệu TeenCare (gần 10 năm, chuyên sâu tuổi dậy thì) → 2. Gắn vấn đề của con với triết lý giáo dục → 3. Chương trình: 2 buổi/tuần (KNS + thể chất), nhóm 5–10 bạn, 60 phút → 4. Coaching 1:1 hằng tháng cho mẹ và con → 5. Quy trình nhập học: test WCA, xếp lớp, hộp quà → 6. Hỏi xác nhận: mẹ đã nắm được chương trình chưa → 7. Báo giá theo gói, rồi im lặng chờ mẹ trả lời → 8. Câu hỏi chốt: mình đăng ký gói nào để thầy cô hỗ trợ?" },
    { hireId: an.id, taskId: "d3-shadow", status: "submitted", body: "Nghe chị Thảo gọi mẹ bé lớp 7. Mục tiêu chiều nay: (1) hỏi ít nhất 3 câu đào sâu mỗi cuộc, (2) đặt lịch tư vấn có giờ cụ thể cho mọi phụ huynh quan tâm." },
  ]);
  await db.insert(s.scriptReads).values({ hireId: an.id, day: 3, count: 12 });

  // Bình: stuck at the day-2 gate (failed role-play test #1).
  await completeDays(binh.id, 1);
  await db.insert(s.taskReports).values([
    { hireId: binh.id, taskId: "d2-learn", status: "redo", reviewerId: trainer.id, reviewedAt: new Date(), reviewerNote: "Thiếu câu tóm tắt – xác nhận và chỉ có 1 câu hỏi đào sâu. Viết lại đủ 3 câu đào sâu theo kịch bản.", body: "Hỏi con học lớp mấy, con trai hay con gái, con có dấu hiệu dậy thì chưa, rồi hỏi mẹ muốn giải quyết vấn đề gì cho con. Hỏi thêm: con như vậy lâu chưa ạ? Sau đó giới thiệu chương trình cho mẹ." },
    { hireId: binh.id, taskId: "d2-shadow", status: "approved", reviewerId: trainer.id, reviewedAt: new Date(), body: "Cuộc gọi của anh Nam với mẹ bé lớp 9 hay cáu gắt. Câu hay: “Mẹ kể cô nghe một biểu hiện gần đây nhất đi ạ?” Mẹ phản đối “chị bận lắm”, anh Nam hẹn gọi lại 20h tối nay và mẹ đồng ý." },
  ]);
  await db.insert(s.scriptReads).values({ hireId: binh.id, day: 2, count: 18 });
  await db.insert(s.tests).values({
    hireId: binh.id,
    testId: "rp1",
    passed: false,
    gradedBy: trainer.id,
    notes: "Đọc kịch bản thay vì nói thuộc lòng; chưa đưa ra 2 khung giờ khi đặt lịch.",
    scorecard: { intro: false, discovery: true, deepen: true, recap: true, booking: false, tone: true },
  });

  // Châu: finished days 0–2, still has day 3 to do.
  await completeDays(chau.id, 2);

  // Dung: graduated last cohort, now in the ramp with 6 days of dial logs.
  await completeDays(dung.id, 6);
  await db.insert(s.tests).values({
    hireId: dung.id,
    testId: "grad",
    passed: true,
    gradedBy: trainer.id,
    scorecard: Object.fromEntries(GRAD_ROWS.map((r) => [r.id, true])),
    notes: "Tốt nghiệp. Cần luyện thêm im lặng sau khi nói giá.",
  });
  const logs = [
    { off: -6, dials: 72, connects: 30, conversations: 11, nextSteps: 4, closes: 0 },
    { off: -5, dials: 70, connects: 29, conversations: 12, nextSteps: 5, closes: 1 },
    { off: -4, dials: 65, connects: 27, conversations: 8, nextSteps: 3, closes: 0 },
    { off: -3, dials: 74, connects: 30, conversations: 13, nextSteps: 6, closes: 1 },
    { off: -2, dials: 71, connects: 30, conversations: 10, nextSteps: 4, closes: 0 },
    { off: -1, dials: 69, connects: 28, conversations: 11, nextSteps: 5, closes: 1 },
  ];
  for (const { off, ...counts } of logs) {
    await db.insert(s.dialLogs).values({ hireId: dung.id, logDate: addDays(today, off), bootcampDay: null, ...counts });
  }
  await db.insert(s.surveys).values({
    hireId: dung.id,
    answers: { start1: "Thêm thời gian shadowing ngày 2", start2: "Gửi kịch bản trước ngày 0", stop: "Bớt slide lý thuyết ngày 1", continue1: "Luyện với phụ huynh AI", continue2: "Game tape cuộc gọi của chính mình" },
  });
}
