import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { loadHire, computeProgress } from "@/lib/progress";
import { readLesson, type LessonKey } from "@/lib/lessons";
import { BOOTCAMP_DAYS, DAYS } from "@/lib/curriculum";
import { Header, HIRE_LINKS } from "@/components/header";
import { Lesson } from "@/components/lesson";

export default async function HireLessonPage({ params }: PageProps<"/hoc-vien/bai-hoc/[day]">) {
  const user = await requireRole("hire");
  const { day } = await params;
  const n = Number(day);
  if (!Number.isInteger(n) || n < 0 || n > BOOTCAMP_DAYS) notFound();
  const p = computeProgress((await loadHire(user.id))!);
  const open = p.status === "graduated" || (n <= p.unlockedDay && n <= Math.max(p.calendarDay, 0));
  const md = open ? await readLesson(String(n) as LessonKey, "hire") : null;

  return (
    <>
      <Header user={user} links={HIRE_LINKS} />
      <main className="mx-auto max-w-4xl px-4 py-6">
        <Link href={`/hoc-vien?day=${n}`} className="text-sm text-brand-600 hover:underline">← Việc của ngày {n}</Link>
        <div className="card mt-3">
          {!open ? (
            <p className="text-slate-600">🔒 Bài học ngày {n} mở khi bạn hoàn thành ngày trước và đến đúng ngày theo lịch khóa.</p>
          ) : md ? (
            <>
              <Lesson markdown={md} />
              {(() => {
                const q = DAYS.find((d) => d.day === n)?.tasks.find((t) => t.type === "quiz");
                return q ? (
                  <div className="mt-8 rounded-2xl border border-brand-200 bg-brand-50 p-5">
                    <p className="font-bold">Xong bài? Làm bài kiểm tra nhanh</p>
                    <p className="mt-1 text-sm text-slate-600">{q.detail}</p>
                    <Link href={`/hoc-vien/quiz/${q.quizKey}`} className="btn-primary mt-3">Làm bài kiểm tra ngày {n} →</Link>
                  </div>
                ) : null;
              })()}
            </>
          ) : (
            <p className="text-slate-600">Chưa có bài học cho ngày này.</p>
          )}
        </div>
      </main>
    </>
  );
}
