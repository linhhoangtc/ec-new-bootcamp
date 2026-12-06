import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";

export type QuizQuestion = { id: string; prompt: string; options: string[]; answer: number; explanation: string; ref?: string };
export type Quiz = { key: string; title: string; passPercent: number; questions: QuizQuestion[] };
// What the browser gets: no answers, no explanations.
export type PublicQuiz = { key: string; title: string; passPercent: number; questions: { id: string; prompt: string; options: string[] }[] };

const KEYS = ["day0", "day1", "day2", "day3", "day4", "day5"] as const;
export type QuizKey = (typeof KEYS)[number];
export const isQuizKey = (k: string): k is QuizKey => (KEYS as readonly string[]).includes(k);

export async function readQuiz(key: QuizKey): Promise<Quiz | null> {
  try {
    const raw = await readFile(path.join(process.cwd(), "content", "quizzes", `${key}.json`), "utf8");
    return JSON.parse(raw) as Quiz;
  } catch {
    return null;
  }
}

export function toPublic(q: Quiz): PublicQuiz {
  return { key: q.key, title: q.title, passPercent: q.passPercent, questions: q.questions.map(({ id, prompt, options }) => ({ id, prompt, options })) };
}

export function grade(q: Quiz, answers: Record<string, number>) {
  const perQuestion = q.questions.map((qq) => ({ id: qq.id, chosen: answers[qq.id] ?? -1, correct: qq.answer, ok: answers[qq.id] === qq.answer, explanation: qq.explanation }));
  const correct = perQuestion.filter((x) => x.ok).length;
  const total = q.questions.length;
  const percent = Math.round((correct / total) * 100);
  return { perQuestion, correct, total, percent, passed: percent >= q.passPercent };
}
