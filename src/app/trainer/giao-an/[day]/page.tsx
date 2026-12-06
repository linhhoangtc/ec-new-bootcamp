import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { readLesson, LESSON_KEYS, type LessonKey } from "@/lib/lessons";
import { Header, STAFF_LINKS } from "@/components/header";
import { Lesson } from "@/components/lesson";

const LABEL: Record<LessonKey, string> = { "0": "Ngày 0", "1": "Ngày 1", "2": "Ngày 2", "3": "Ngày 3", "4": "Ngày 4", "5": "Ngày 5", graduation: "Tốt nghiệp" };

export default async function LessonPlanPage({ params }: PageProps<"/trainer/giao-an/[day]">) {
  const user = await requireRole("trainer", "lead");
  const { day } = await params;
  if (!(LESSON_KEYS as readonly string[]).includes(day)) notFound();
  const md = await readLesson(day as LessonKey, "staff");

  return (
    <>
      <Header user={user} links={STAFF_LINKS} />
      <main className="mx-auto max-w-5xl px-4 py-6">
        <nav className="flex flex-wrap gap-2">
          {LESSON_KEYS.map((k) => (
            <Link key={k} href={`/trainer/giao-an/${k}`} className={k === day ? "btn-primary px-3 py-1" : "btn-ghost px-3 py-1"}>
              {LABEL[k]}
            </Link>
          ))}
        </nav>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <p className="text-sm text-slate-500">Giáo án đầy đủ cho trainer. Học viên thấy cùng bài này nhưng không có phần “Trainer chuẩn bị” và đáp án quiz.</p>
          <Link href={`/trainer/giao-an/${day}/slides`} className="btn-primary ml-auto px-3 py-1.5">Trình chiếu ▶</Link>
        </div>
        <div className="card mt-3">{md ? <Lesson markdown={md} /> : <p>Chưa có giáo án.</p>}</div>
      </main>
    </>
  );
}
