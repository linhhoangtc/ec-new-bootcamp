import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { loadHire, computeProgress, quizBest } from "@/lib/progress";
import { readQuiz, toPublic, isQuizKey } from "@/lib/quizzes";
import { ALL_TASKS } from "@/lib/curriculum";
import { Header, HIRE_LINKS } from "@/components/header";
import { QuizClient } from "./quiz-client";

export default async function QuizPage({ params }: PageProps<"/hoc-vien/quiz/[key]">) {
  const user = await requireRole("hire");
  const { key } = await params;
  if (!isQuizKey(key)) notFound();
  const task = ALL_TASKS.find((t) => t.type === "quiz" && t.quizKey === key);
  if (!task) notFound();
  const data = (await loadHire(user.id))!;
  const p = computeProgress(data);
  const open = p.status === "graduated" || (task.day <= p.unlockedDay && task.day <= Math.max(p.calendarDay, 0));
  const quiz = open ? await readQuiz(key) : null;
  const best = quizBest(data, key);
  const attempts = data.quizzes.filter((q) => q.quizKey === key).length;

  return (
    <>
      <Header user={user} links={HIRE_LINKS} />
      <main className="mx-auto max-w-3xl px-4 py-6">
        <Link href={`/hoc-vien?day=${task.day}`} className="text-sm text-brand-700 hover:underline">← Việc của ngày {task.day}</Link>
        <div className="card mt-3">
          {!open ? (
            <p className="text-slate-600">🔒 Bài kiểm tra này mở cùng ngày {task.day}.</p>
          ) : !quiz ? (
            <p className="text-slate-600">Chưa có nội dung bài kiểm tra. Báo trainer nhé.</p>
          ) : (
            <>
              <h1 className="text-xl font-bold">{quiz.title}</h1>
              <p className="mt-1 text-sm text-slate-600">
                {quiz.questions.length} câu · đạt từ {quiz.passPercent}% · làm lại không giới hạn, tính lần cao nhất
                {best && <> · lần cao nhất: <b className={best.percent >= quiz.passPercent ? "text-emerald-700" : "text-amber-700"}>{best.percent}%</b> ({attempts} lần)</>}
              </p>
              <div className="mt-5">
                <QuizClient quiz={toPublic(quiz)} lessonHref={`/hoc-vien/bai-hoc/${task.day}`} />
              </div>
            </>
          )}
        </div>
      </main>
    </>
  );
}
