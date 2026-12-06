import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { readLesson, LESSON_KEYS, type LessonKey } from "@/lib/lessons";
import { SlidesClient } from "./slides-client";

const LABEL: Record<LessonKey, string> = { "0": "Ngày 0", "1": "Ngày 1", "2": "Ngày 2", "3": "Ngày 3", "4": "Ngày 4", "5": "Ngày 5", graduation: "Tốt nghiệp" };

// Full-screen slide mode of a lesson plan, for the trainer to project in the room.
// The server reads the Markdown; the client splits it into slides. Only plain strings cross the boundary.
export default async function LessonSlidesPage({ params }: PageProps<"/trainer/giao-an/[day]/slides">) {
  await requireRole("trainer", "lead");
  const { day } = await params;
  if (!(LESSON_KEYS as readonly string[]).includes(day)) notFound();
  const key = day as LessonKey;
  const md = await readLesson(key, "staff");
  if (!md) notFound();

  return <SlidesClient markdown={md} title={LABEL[key]} day={key} />;
}
