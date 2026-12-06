import { describe, expect, it } from "vitest";
import { grade, isQuizKey, readQuiz, toPublic, type Quiz, type QuizKey } from "@/lib/quizzes";
import { ALL_TASKS } from "@/lib/curriculum";

const KEYS: QuizKey[] = ["day0", "day1", "day2", "day3", "day4", "day5"];

function allCorrect(q: Quiz) {
  return Object.fromEntries(q.questions.map((qq) => [qq.id, qq.answer]));
}
function allWrong(q: Quiz) {
  return Object.fromEntries(q.questions.map((qq) => [qq.id, (qq.answer + 1) % qq.options.length]));
}

describe("Ngân hàng câu hỏi (content/quizzes)", () => {
  for (const key of KEYS) {
    it(`${key}: đủ câu, mỗi câu 4 lựa chọn, đáp án hợp lệ, có giải thích, id duy nhất`, async () => {
      const q = await readQuiz(key);
      expect(q).not.toBeNull();
      expect(q!.key).toBe(key);
      expect(q!.questions).toHaveLength(key === "day0" ? 15 : 12);
      expect(new Set(q!.questions.map((x) => x.id)).size).toBe(q!.questions.length);
      for (const qq of q!.questions) {
        expect(qq.options, qq.id).toHaveLength(4);
        expect(new Set(qq.options).size, qq.id).toBe(4);
        expect(qq.answer, qq.id).toBeGreaterThanOrEqual(0);
        expect(qq.answer, qq.id).toBeLessThan(4);
        expect(qq.prompt.trim().length, qq.id).toBeGreaterThan(10);
        expect(qq.explanation.trim().length, qq.id).toBeGreaterThan(10);
      }
    });

    it(`${key}: ngưỡng đạt trùng với task quiz trong chương trình`, async () => {
      const q = await readQuiz(key);
      const task = ALL_TASKS.find((t) => t.type === "quiz" && t.quizKey === key);
      expect(task).toBeTruthy();
      expect(q!.passPercent).toBe(task!.passPercent);
    });
  }

  it("đáp án không bị dồn vào một vị trí (mỗi vị trí ≤ 60% số câu)", async () => {
    for (const key of KEYS) {
      const q = (await readQuiz(key))!;
      const counts = [0, 0, 0, 0];
      for (const qq of q.questions) counts[qq.answer]++;
      for (const c of counts) expect(c, key).toBeLessThanOrEqual(Math.ceil(q.questions.length * 0.6));
    }
  });

  it("isQuizKey chỉ nhận day0–day5", () => {
    expect(isQuizKey("day0")).toBe(true);
    expect(isQuizKey("day5")).toBe(true);
    expect(isQuizKey("day6")).toBe(false);
    expect(isQuizKey("../etc/passwd")).toBe(false);
  });

  it("toPublic bỏ đáp án và giải thích trước khi gửi xuống trình duyệt", async () => {
    const q = (await readQuiz("day1"))!;
    const pub = toPublic(q);
    expect(pub.questions).toHaveLength(q.questions.length);
    for (const qq of pub.questions as unknown as Record<string, unknown>[]) {
      expect(qq).not.toHaveProperty("answer");
      expect(qq).not.toHaveProperty("explanation");
    }
  });
});

describe("Chấm quiz (grade)", () => {
  it("đúng hết → 100%, đạt", async () => {
    const q = (await readQuiz("day2"))!;
    const r = grade(q, allCorrect(q));
    expect(r.correct).toBe(q.questions.length);
    expect(r.percent).toBe(100);
    expect(r.passed).toBe(true);
  });

  it("sai hết → 0%, trượt; câu bỏ trống tính là sai", async () => {
    const q = (await readQuiz("day2"))!;
    expect(grade(q, allWrong(q)).percent).toBe(0);
    const r = grade(q, {});
    expect(r.correct).toBe(0);
    expect(r.perQuestion.every((x) => x.chosen === -1 && !x.ok)).toBe(true);
    expect(r.passed).toBe(false);
  });

  it("ngưỡng 80% với 12 câu: 9/12 (75%) trượt, 10/12 (83%) đạt", async () => {
    const q = (await readQuiz("day3"))!;
    const correct = allCorrect(q);
    const ids = q.questions.map((x) => x.id);
    const wrongN = (n: number) => ({ ...correct, ...Object.fromEntries(ids.slice(0, n).map((id) => [id, -1])) });
    const nine = grade(q, wrongN(3));
    expect(nine.correct).toBe(9);
    expect(nine.percent).toBe(75);
    expect(nine.passed).toBe(false);
    const ten = grade(q, wrongN(2));
    expect(ten.percent).toBe(83);
    expect(ten.passed).toBe(true);
  });

  it("ngưỡng 85% đầu vào với 15 câu: 12/15 (80%) trượt, 13/15 (87%) đạt", async () => {
    const q = (await readQuiz("day0"))!;
    const correct = allCorrect(q);
    const ids = q.questions.map((x) => x.id);
    const wrongN = (n: number) => ({ ...correct, ...Object.fromEntries(ids.slice(0, n).map((id) => [id, -1])) });
    expect(grade(q, wrongN(3)).passed).toBe(false);
    expect(grade(q, wrongN(2)).passed).toBe(true);
  });

  it("kết quả từng câu nêu đúng lựa chọn, đáp án và giải thích", async () => {
    const q = (await readQuiz("day4"))!;
    const first = q.questions[0];
    const r = grade(q, { ...allCorrect(q), [first.id]: (first.answer + 2) % 4 });
    const row = r.perQuestion.find((x) => x.id === first.id)!;
    expect(row.ok).toBe(false);
    expect(row.correct).toBe(first.answer);
    expect(row.explanation).toBe(first.explanation);
    expect(r.correct).toBe(q.questions.length - 1);
  });
});
