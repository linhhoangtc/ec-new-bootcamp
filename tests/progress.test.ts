import { describe, expect, it } from "vitest";
import { ALL_TASKS, DAYS, GRAD_ROWS } from "@/lib/curriculum";
import { computeProgress, computeRamp, computeReadiness, dayComplete, pendingReviews, quizBest, reportAccepted, taskComplete } from "@/lib/progress";
import { addDays } from "@/lib/time";
import { attempt, completeDay, completeTask, dialLog, makeHire, practice, report, test } from "./helpers";

const TODAY = "2026-12-10";
const startedDaysAgo = (n: number) => addDays(TODAY, -n);
const REQUIRED = ALL_TASKS.filter((t) => t.required).length;

describe("Mở khóa theo ngày (computeProgress)", () => {
  it("học viên mới, khóa bắt đầu hôm nay: ở ngày 0, đúng tiến độ, 0/49 việc", () => {
    const p = computeProgress(makeHire(startedDaysAgo(0)), TODAY);
    expect(p.calendarDay).toBe(0);
    expect(p.unlockedDay).toBe(0);
    expect(p.activeDay).toBe(0);
    expect(p.status).toBe("on_track");
    expect(p.daysBehind).toBe(0);
    expect(p.completedTasks).toBe(0);
    expect(p.totalTasks).toBe(REQUIRED);
    expect(REQUIRED).toBe(49);
    expect(p.aheadOfCalendar).toBe(false);
    expect(p.ramp).toBeNull();
  });

  it("khóa chưa bắt đầu (ngày mai) → trạng thái chưa bắt đầu", () => {
    const p = computeProgress(makeHire(addDays(TODAY, 1)), TODAY);
    expect(p.calendarDay).toBe(-1);
    expect(p.status).toBe("not_started");
  });

  it("xong ngày 0 ngay trong ngày 0 → ngày 1 đã mở khóa nhưng chỉ hiện từ ngày mai (đi trước lịch)", () => {
    const h = makeHire(startedDaysAgo(0));
    completeDay(h, 0);
    const p = computeProgress(h, TODAY);
    expect(dayComplete(h, 0)).toBe(true);
    expect(p.unlockedDay).toBe(1);
    expect(p.activeDay).toBe(0);
    expect(p.aheadOfCalendar).toBe(true);
    expect(p.status).toBe("on_track");
  });

  it("xong ngày 0, hôm nay là ngày 1 theo lịch → ngày 1 là ngày đang làm", () => {
    const h = makeHire(startedDaysAgo(1));
    completeDay(h, 0);
    const p = computeProgress(h, TODAY);
    expect(p.activeDay).toBe(1);
    expect(p.aheadOfCalendar).toBe(false);
  });

  it("mới xong ngày 0 mà lịch đã sang ngày 3 → chậm 2 ngày", () => {
    const h = makeHire(startedDaysAgo(3));
    completeDay(h, 0);
    const p = computeProgress(h, TODAY);
    expect(p.unlockedDay).toBe(1);
    expect(p.daysBehind).toBe(2);
    expect(p.status).toBe("behind");
  });

  it("không bao giờ mở ngày sau khi còn một việc bắt buộc của ngày trước", () => {
    const h = makeHire(startedDaysAgo(2));
    completeDay(h, 0);
    const day1 = DAYS.find((d) => d.day === 1)!;
    for (const t of day1.tasks.filter((t) => t.required && t.type !== "reads")) completeTask(h, t, 1);
    h.reads.set(1, 24); // one read short
    expect(computeProgress(h, TODAY).unlockedDay).toBe(1);
    h.reads.set(1, 25);
    expect(computeProgress(h, TODAY).unlockedDay).toBe(2);
  });

  it("trượt role-play test #1 ở ngày 2 → bị chặn ở cổng, kèm ghi chú của trainer", () => {
    const h = makeHire(startedDaysAgo(2));
    completeDay(h, 0);
    completeDay(h, 1);
    const day2 = DAYS.find((d) => d.day === 2)!;
    for (const t of day2.tasks.filter((t) => t.required && t.type !== "test")) completeTask(h, t, 2);
    h.tests.set("rp1", test("rp1", false, { intro: false }, new Date(), "Đọc kịch bản thay vì nói thuộc lòng."));
    const p = computeProgress(h, TODAY);
    expect(p.unlockedDay).toBe(2);
    expect(p.status).toBe("blocked");
    expect(p.blockedBy).toEqual({ testId: "rp1", notes: "Đọc kịch bản thay vì nói thuộc lòng." });
  });

  it("thi lại đạt → hết chặn, ngày 3 mở", () => {
    const h = makeHire(startedDaysAgo(2));
    completeDay(h, 0);
    completeDay(h, 1);
    completeDay(h, 2);
    h.tests.set("rp1", test("rp1", true, {}));
    const p = computeProgress(h, TODAY);
    expect(p.blockedBy).toBeNull();
    expect(p.unlockedDay).toBe(3);
    expect(p.status).toBe("on_track");
  });

  it("xong cả 6 ngày → tốt nghiệp, vào ramp, cửa sổ 60 ngày đếm từ ngày 0", () => {
    const h = makeHire(startedDaysAgo(7));
    for (let d = 0; d <= 5; d++) completeDay(h, d);
    const p = computeProgress(h, TODAY);
    expect(p.status).toBe("graduated");
    expect(p.unlockedDay).toBe(6);
    expect(p.activeDay).toBe(6);
    expect(p.completedTasks).toBe(REQUIRED);
    expect(p.daysBehind).toBe(0);
    expect(p.windowDay).toBe(7);
    expect(p.ramp).not.toBeNull();
  });

  it("số ngày chậm có trần (không làm gì sau 30 ngày → chậm 8)", () => {
    const p = computeProgress(makeHire(startedDaysAgo(30)), TODAY);
    expect(p.daysBehind).toBe(8);
    expect(p.status).toBe("behind");
  });
});

describe("Từng loại việc (taskComplete)", () => {
  const task = (id: string) => ALL_TASKS.find((t) => t.id === id)!;

  it("quiz: tính lần cao nhất, phải đạt ngưỡng của ngày (80% / 85%)", () => {
    const h = makeHire(TODAY);
    h.quizzes.push(attempt("day1", 75));
    expect(taskComplete(h, task("d1-quiz"), 1)).toBe(false);
    h.quizzes.push(attempt("day1", 92));
    expect(taskComplete(h, task("d1-quiz"), 1)).toBe(true);
    expect(quizBest(h, "day1")!.percent).toBe(92);
    h.quizzes.push(attempt("day0", 84));
    expect(taskComplete(h, task("d0-quiz"), 0)).toBe(false);
    h.quizzes.push(attempt("day0", 85));
    expect(taskComplete(h, task("d0-quiz"), 0)).toBe(true);
  });

  it("bài nộp: đủ dài là tính, trainer trả lại (redo) thì không, thiếu link bắt buộc thì không", () => {
    const h = makeHire(TODAY);
    const t = task("d1-onboard");
    h.reports.set(t.id, report(t.id, "x".repeat(t.minChars! - 1)));
    expect(reportAccepted(h, t)).toBe(false);
    h.reports.set(t.id, report(t.id, "x".repeat(t.minChars!)));
    expect(reportAccepted(h, t)).toBe(true);
    h.reports.set(t.id, report(t.id, "x".repeat(t.minChars!), "redo"));
    expect(reportAccepted(h, t)).toBe(false);

    const withLink = task("d3-owncalls");
    expect(withLink.link).toBe("required");
    h.reports.set(withLink.id, report(withLink.id, "x".repeat(withLink.minChars!)));
    expect(reportAccepted(h, withLink)).toBe(false);
    h.reports.set(withLink.id, report(withLink.id, "x".repeat(withLink.minChars!), "submitted", "https://drive.example/rec"));
    expect(reportAccepted(h, withLink)).toBe(true);
  });

  it("luyện với phụ huynh AI: chỉ phiên ≥7 điểm đúng phần mới được tính", () => {
    const t = ALL_TASKS.find((x) => x.type === "practice" && (x.sessions ?? 1) >= 2)!;
    const h = makeHire(TODAY);
    for (let i = 0; i < t.sessions! - 1; i++) h.practice.push(practice(t.section!, 9));
    h.practice.push(practice(t.section!, 6)); // below the bar
    h.practice.push(practice(t.section === "intro" ? "pitch" : "intro", 10)); // wrong section
    expect(taskComplete(h, t, t.day)).toBe(false);
    h.practice.push(practice(t.section!, 7));
    expect(taskComplete(h, t, t.day)).toBe(true);
  });

  it("nộp 2 cuộc gọi thật và nhật ký gọi", () => {
    const h = makeHire(TODAY);
    expect(taskComplete(h, task("d5-calls"), 5)).toBe(false);
    completeTask(h, task("d5-calls"), 5);
    expect(taskComplete(h, task("d5-calls"), 5)).toBe(true);
    const dials = ALL_TASKS.find((x) => x.type === "dials")!;
    expect(taskComplete(h, dials, dials.day)).toBe(false);
    h.done.add(dials.id);
    expect(taskComplete(h, dials, dials.day)).toBe(true);
  });

  it("đếm bài nộp đang chờ trainer", () => {
    const h = makeHire(TODAY);
    h.reports.set("a", report("a", "x", "submitted"));
    h.reports.set("b", report("b", "x", "approved"));
    h.reports.set("c", report("c", "x", "redo"));
    expect(pendingReviews(h)).toBe(1);
  });
});

describe("Bảng sẵn sàng theo 9 năng lực (computeReadiness)", () => {
  it("đọc từ phiếu chấm gần nhất: dòng nào trượt thì năng lực đó trượt", () => {
    const h = makeHire(TODAY);
    h.tests.set("rp1", test("rp1", false, { intro: false, discovery: true, deepen: true, recap: true, booking: false, tone: true }));
    h.practice.push(practice("intro", 6), practice("intro", 8));
    const r = Object.fromEntries(computeReadiness(h).map((x) => [x.id, x]));
    expect(Object.keys(r)).toEqual(GRAD_ROWS.map((g) => g.id));
    expect(r.intro.tested).toBe("fail");
    expect(r.discovery.tested).toBe("pass"); // both discovery rows passed
    expect(r.recap.tested).toBe("pass");
    expect(r.crm.tested).toBe("fail"); // booking row
    expect(r.tone.tested).toBe("pass");
    expect(r.pitch.tested).toBeNull();
    expect(r.intro.practiceBest).toBe(8);
    expect(r.pitch.practiceBest).toBeNull();
  });

  it("bài thi sau ghi đè bài thi trước cho cùng năng lực", () => {
    const h = makeHire(TODAY);
    h.tests.set("rp1", test("rp1", false, { intro: false }, new Date("2026-12-01")));
    h.tests.set("rp2", test("rp2", true, { intro: true }, new Date("2026-12-03")));
    const intro = computeReadiness(h).find((x) => x.id === "intro")!;
    expect(intro.tested).toBe("pass");
    expect(intro.testedIn).toBe("rp2");
  });
});

describe("Cổng ramp sau tốt nghiệp (computeRamp)", () => {
  it("5 ngày đạt trong 7 ngày gần nhất → qua Cổng 1; 4 ngày thì chưa", () => {
    const h = makeHire(startedDaysAgo(14));
    for (let i = 1; i <= 5; i++) h.dialLogs.push(dialLog(addDays(TODAY, -i), 11));
    h.dialLogs.push(dialLog(addDays(TODAY, -6), 8)); // under 10 conversations
    expect(computeRamp(h, TODAY).gate1QualifyingDays).toBe(5);
    expect(computeRamp(h, TODAY).gate1Passed).toBe(true);
    h.dialLogs[0] = dialLog(addDays(TODAY, -1), 11, 1); // lost a lead to the SLA pool
    expect(computeRamp(h, TODAY).gate1QualifyingDays).toBe(4);
    expect(computeRamp(h, TODAY).gate1Passed).toBe(false);
  });

  it("chỉ tính nhật ký sau tốt nghiệp và trong 7 ngày", () => {
    const h = makeHire(startedDaysAgo(14));
    h.dialLogs.push(dialLog(addDays(TODAY, -8), 12)); // too old
    h.dialLogs.push(dialLog(addDays(TODAY, -2), 12, 0, 3)); // bootcamp day 3 log
    h.dialLogs.push(dialLog(addDays(TODAY, -1), 12));
    expect(computeRamp(h, TODAY).last7).toHaveLength(1);
    expect(computeRamp(h, TODAY).gate2Passed).toBe(false);
    h.tests.set("gate2", test("gate2", true));
    expect(computeRamp(h, TODAY).gate2Passed).toBe(true);
  });
});
