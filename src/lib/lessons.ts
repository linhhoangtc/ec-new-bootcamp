import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";

// Lesson plans (giáo án) live in content/lessons as Markdown, one file per day plus graduation.
// The same text is in the "Giáo án Bootcamp EC New (TeenCare)" doc.
export const LESSON_KEYS = ["0", "1", "2", "3", "4", "5", "graduation"] as const;
export type LessonKey = (typeof LESSON_KEYS)[number];

const FILE: Record<LessonKey, string> = {
  "0": "day0.md",
  "1": "day1.md",
  "2": "day2.md",
  "3": "day3.md",
  "4": "day4.md",
  "5": "day5.md",
  graduation: "graduation.md",
};

// Sections new hires don't see: trainer prep and the quiz (it contains the answers).
const HIDDEN_FOR_HIRES = [/^##\s+Trainer chuẩn bị/i, /^##\s+Câu hỏi kiểm tra/i];

export async function readLesson(key: LessonKey, audience: "hire" | "staff"): Promise<string | null> {
  try {
    const md = await readFile(path.join(process.cwd(), "content", "lessons", FILE[key]), "utf8");
    return audience === "staff" ? md : stripSections(md, HIDDEN_FOR_HIRES);
  } catch {
    return null;
  }
}

function stripSections(md: string, patterns: RegExp[]): string {
  const out: string[] = [];
  let skipping = false;
  for (const line of md.split("\n")) {
    if (/^##\s/.test(line)) skipping = patterns.some((p) => p.test(line));
    if (!skipping) out.push(line);
  }
  return out.join("\n");
}
