import { describe, expect, it } from "vitest";
import { ALL_TASKS, BOOTCAMP_DAYS, DAYS, GRAD_ROWS, RAMP, SECTION_COMPETENCY, SURVEY_DAY, TESTS, TEST_ROWS, type Section } from "@/lib/curriculum";

const competencyIds = GRAD_ROWS.map((r) => r.id);

describe("Chương trình 5 ngày (curriculum)", () => {
  it("có đúng 6 ngày: ngày 0 đến ngày 5, theo thứ tự", () => {
    expect(BOOTCAMP_DAYS).toBe(5);
    expect(SURVEY_DAY).toBe(6);
    expect(DAYS.map((d) => d.day)).toEqual([0, 1, 2, 3, 4, 5]);
  });

  it("mọi task có id duy nhất", () => {
    const ids = ALL_TASKS.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("không còn ô tích (check): mọi việc đều là bài nộp có đề bài và độ dài tối thiểu", () => {
    expect(ALL_TASKS.some((t) => t.type === "check")).toBe(false);
    for (const t of ALL_TASKS.filter((t) => t.type === "report")) {
      expect(t.prompt, t.id).toBeTruthy();
      expect(t.minChars, t.id).toBeGreaterThan(0);
      if (t.link === "required") expect(t.linkLabel, t.id).toBeTruthy();
    }
  });

  it("mỗi ngày có đúng 1 bài quiz: ngày 0 đạt ≥85%, ngày 1–5 đạt ≥80%", () => {
    for (const d of DAYS) {
      const quizzes = d.tasks.filter((t) => t.type === "quiz");
      expect(quizzes, `ngày ${d.day}`).toHaveLength(1);
      expect(quizzes[0].quizKey).toBe(`day${d.day}`);
      expect(quizzes[0].passPercent).toBe(d.day === 0 ? 85 : 80);
      expect(quizzes[0].required).toBe(true);
    }
  });

  it("ngày 1–5 có 25 lượt đọc kịch bản; ngày 3–5 có nhật ký gọi thật", () => {
    for (const d of DAYS.filter((d) => d.day >= 1)) expect(d.tasks.some((t) => t.type === "reads"), `ngày ${d.day}`).toBe(true);
    for (const d of DAYS.filter((d) => d.day >= 3)) expect(d.tasks.some((t) => t.type === "dials"), `ngày ${d.day}`).toBe(true);
    expect(DAYS.find((d) => d.day === 2)!.tasks.some((t) => t.type === "dials")).toBe(false);
  });

  it("3 cổng trainer chấm nằm đúng ngày: rp1 ngày 2, rp2 ngày 4, tốt nghiệp ngày 5", () => {
    for (const [id, meta] of Object.entries(TESTS)) {
      const task = ALL_TASKS.find((t) => t.type === "test" && t.testId === id);
      expect(task, id).toBeTruthy();
      expect(task!.day).toBe(meta.day);
      expect(task!.required).toBe(true);
    }
    expect(DAYS.find((d) => d.day === 5)!.tasks.some((t) => t.type === "submission")).toBe(true);
  });

  it("phiếu chấm: rp1 6 dòng, rp2 9 dòng (1 dòng trượt ngay), tốt nghiệp = 9 năng lực", () => {
    expect(TEST_ROWS.rp1).toHaveLength(6);
    expect(TEST_ROWS.rp2).toHaveLength(9);
    expect(TEST_ROWS.rp2.filter((r) => r.autoFail).map((r) => r.id)).toEqual(["honest"]);
    expect(TEST_ROWS.grad.map((r) => r.id)).toEqual(competencyIds);
    expect(GRAD_ROWS).toHaveLength(9);
  });

  it("mọi dòng phiếu chấm có id duy nhất trong bài và gắn với một năng lực tốt nghiệp", () => {
    for (const [testId, rows] of Object.entries(TEST_ROWS)) {
      expect(new Set(rows.map((r) => r.id)).size, testId).toBe(rows.length);
      for (const r of rows) {
        expect(r.area, `${testId}/${r.id}`).toBeTruthy();
        expect(r.pass, `${testId}/${r.id}`).toBeTruthy();
        expect(competencyIds, `${testId}/${r.id}`).toContain(r.competency);
      }
    }
  });

  it("mọi phần luyện với phụ huynh AI đều xây một năng lực có trong phiếu tốt nghiệp", () => {
    const sections: Section[] = ["intro", "discovery", "pitch", "close", "objections", "full"];
    for (const s of sections) {
      expect(SECTION_COMPETENCY[s].length, s).toBeGreaterThan(0);
      for (const c of SECTION_COMPETENCY[s]) expect(competencyIds).toContain(c);
    }
    for (const t of ALL_TASKS.filter((t) => t.type === "practice")) {
      expect(sections, t.id).toContain(t.section);
      expect(t.sessions, t.id).toBeGreaterThan(0);
    }
  });

  it("cổng ramp 1: 5 ngày đạt trong 7 ngày, ≥10 hội thoại/ngày", () => {
    expect(RAMP.gate1.daysNeeded).toBe(5);
    expect(RAMP.gate1.minConversations).toBe(10);
    expect(RAMP.gate2.connectCap).toBeGreaterThan(RAMP.gate1.connectCap);
  });
});
