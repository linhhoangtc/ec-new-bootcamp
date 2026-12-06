import { describe, expect, it } from "vitest";
import { DAYS, TESTS } from "@/lib/curriculum";
import { TOUR_STEPS, TOUR_TASK_ID, coachFor } from "@/lib/coach";
import { computeProgress } from "@/lib/progress";
import { addDays } from "@/lib/time";
import { completeDay, dialLog, makeHire, report, test } from "./helpers";

const TODAY = "2026-12-10";
const at = (hhmmVN: string) => new Date(`${TODAY}T${hhmmVN}:00+07:00`);
const view = (h: ReturnType<typeof makeHire>, now = at("09:00")) => coachFor(h, computeProgress(h, TODAY), now);

describe("Coach Mai (luật, không cần AI)", () => {
  it("tour 8 bước hiện cho người mới và tắt sau khi xem xong", () => {
    expect(TOUR_STEPS).toHaveLength(8);
    const h = makeHire(TODAY);
    expect(view(h).showTour).toBe(true);
    h.done.add(TOUR_TASK_ID);
    expect(view(h).showTour).toBe(false);
  });

  it("luôn chỉ đúng một việc tiếp theo: việc bắt buộc đầu tiên chưa xong của ngày đang làm", () => {
    const h = makeHire(TODAY);
    const v = view(h);
    const first = DAYS[0].tasks.find((t) => t.required)!;
    expect(v.greeting).toContain("Ngày 0");
    expect(v.nextAction?.title).toBe(first.title);
    expect(v.nextAction?.href).toContain(first.type === "quiz" ? `/hoc-vien/quiz/${first.quizKey}` : `#task-${first.id}`);
  });

  it("việc tiếp theo là quiz → dẫn thẳng tới trang quiz và nêu ngưỡng đạt", () => {
    const h = makeHire(TODAY);
    for (const t of DAYS[0].tasks.filter((t) => t.required && t.type !== "quiz")) {
      if (t.type === "report") h.reports.set(t.id, report(t.id, "x".repeat(t.minChars ?? 0), "approved"));
      else h.done.add(t.id);
    }
    const v = view(h);
    expect(v.nextAction?.href).toBe("/hoc-vien/quiz/day0");
    expect(v.nextAction?.why).toContain("85%");
  });

  it("xong việc hôm nay → không giao thêm, nhắc ngày mai mở", () => {
    const h = makeHire(TODAY);
    completeDay(h, 0);
    const v = view(h);
    expect(v.nextAction).toBeNull();
    expect(v.nudges.map((n) => n.level)).toContain("info");
    expect(v.nudges.some((n) => n.text.includes("Ngày 1 mở vào ngày mai"))).toBe(true);
  });

  it("bị chặn ở cổng → nhắc khẩn kèm ghi chú của trainer", () => {
    const h = makeHire(addDays(TODAY, -2));
    completeDay(h, 0);
    completeDay(h, 1);
    h.tests.set("rp1", test("rp1", false, { intro: false }, new Date(), "Chưa đưa ra 2 khung giờ."));
    const urgent = view(h).nudges.filter((n) => n.level === "urgent");
    expect(urgent.some((n) => n.text.includes(TESTS.rp1.title) && n.text.includes("Chưa đưa ra 2 khung giờ."))).toBe(true);
  });

  it("trainer trả lại bài → nhắc khẩn làm lại; chậm lịch → nhắc khẩn số ngày chậm", () => {
    const h = makeHire(addDays(TODAY, -3));
    completeDay(h, 0);
    h.reports.set("d1-onboard", report("d1-onboard", "x".repeat(200), "redo"));
    const texts = view(h).nudges.filter((n) => n.level === "urgent").map((n) => n.text);
    expect(texts.some((t) => t.includes("làm lại 1 bài nộp"))).toBe(true);
    expect(texts.some((t) => t.includes("chậm 2 ngày"))).toBe(true);
  });

  it("đọc kịch bản: nhắc lúc trưa khi <10 lượt, nhắc chiều khi <20 lượt, sáng chưa nhắc", () => {
    const h = makeHire(addDays(TODAY, -1));
    completeDay(h, 0);
    h.reads.set(1, 5);
    expect(view(h, at("09:00")).nudges.filter((n) => n.level === "warn")).toHaveLength(0);
    expect(view(h, at("12:00")).nudges.some((n) => n.text.includes("Mới 5/25"))).toBe(true);
    const evening = view(h, at("17:30")).nudges.map((n) => n.text);
    expect(evening.some((t) => t.includes("Còn 20 lần đọc"))).toBe(true);
  });

  it("ngày có cổng → nhắc luyện trước khi thi; ngày gọi thật → 17h chưa ghi nhật ký thì nhắc", () => {
    const d2 = makeHire(addDays(TODAY, -2));
    completeDay(d2, 0);
    completeDay(d2, 1);
    expect(view(d2).nudges.some((n) => n.text.includes(TESTS.rp1.title))).toBe(true);

    const d3 = makeHire(addDays(TODAY, -3));
    for (let d = 0; d <= 2; d++) completeDay(d3, d);
    expect(view(d3, at("17:30")).nudges.some((n) => n.text.includes("Chưa có nhật ký gọi hôm nay"))).toBe(true);
    expect(view(d3, at("10:00")).nudges.some((n) => n.text.includes("Chưa có nhật ký gọi hôm nay"))).toBe(false);
  });

  it("đã tốt nghiệp → chế độ săn: việc tiếp theo là Cổng 1, nhắc khảo sát ngày 6", () => {
    const h = makeHire(addDays(TODAY, -8));
    for (let d = 0; d <= 5; d++) completeDay(h, d);
    for (let i = 1; i <= 3; i++) h.dialLogs.push(dialLog(addDays(TODAY, -i), 12));
    const v = view(h, at("09:00"));
    expect(v.greeting).toContain("tốt nghiệp");
    expect(v.showTour).toBe(false);
    expect(v.nextAction?.title).toContain("Cổng 1: 3/5");
    expect(v.nudges.some((n) => n.text.includes("Khảo sát ngày 6"))).toBe(true);
  });

  it("khóa chưa bắt đầu → chào và không giao việc", () => {
    const v = view(makeHire(addDays(TODAY, 2)));
    expect(v.nextAction).toBeNull();
    expect(v.greeting).toContain("chưa bắt đầu");
  });
});
