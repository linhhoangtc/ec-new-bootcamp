"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { submitQuiz } from "@/app/actions";
import type { PublicQuiz } from "@/lib/quizzes";

export function QuizClient({ quiz, lessonHref }: { quiz: PublicQuiz; lessonHref: string }) {
  const router = useRouter();
  const [state, action, pending] = useActionState(submitQuiz, undefined);
  const [picked, setPicked] = useState<Record<string, number>>({});
  const [round, setRound] = useState(0);
  const result = state?.result;
  const answered = Object.keys(picked).length;

  if (result) {
    const byId = new Map(result.perQuestion.map((r) => [r.id, r]));
    return (
      <div className="space-y-4">
        <div className={`rounded-xl p-4 ${result.passed ? "bg-emerald-50" : "bg-amber-50"}`}>
          <p className="text-2xl font-bold">{result.percent}% · {result.correct}/{result.total} câu đúng</p>
          <p className="mt-1 text-sm">{result.passed ? "Đạt. Việc này đã được tính xong." : `Chưa đạt ${result.passPercent}%. Xem lại các câu sai dưới đây, đọc lại bài, rồi làm lại.`}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button className="btn-primary" onClick={() => { setPicked({}); setRound((r) => r + 1); router.refresh(); }}>
              {result.passed ? "Làm lại để luyện thêm" : "Làm lại"}
            </button>
            <Link href={lessonHref} className="btn-ghost">Đọc lại bài học</Link>
          </div>
        </div>
        <ol className="space-y-3">
          {quiz.questions.map((q, i) => {
            const r = byId.get(q.id)!;
            return (
              <li key={q.id} className={`rounded-xl border p-3 ${r.ok ? "border-emerald-200" : "border-red-200 bg-red-50/40"}`}>
                <p className="font-medium">{i + 1}. {q.prompt}</p>
                <ul className="mt-2 space-y-1 text-sm">
                  {q.options.map((o, k) => (
                    <li key={k} className={`rounded px-2 py-1 ${k === r.correct ? "bg-emerald-100 font-semibold" : k === r.chosen ? "bg-red-100 line-through" : ""}`}>
                      {o}
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-sm text-slate-600">{r.explanation}</p>
              </li>
            );
          })}
        </ol>
      </div>
    );
  }

  return (
    <form key={round} action={action} className="space-y-5">
      <input type="hidden" name="quizKey" value={quiz.key} />
      <ol className="space-y-5">
        {quiz.questions.map((q, i) => (
          <li key={q.id}>
            <p className="font-medium">{i + 1}. {q.prompt}</p>
            <div className="mt-2 grid gap-2">
              {q.options.map((o, k) => (
                <label key={k} className={`flex cursor-pointer items-start gap-3 rounded-lg border p-2.5 text-sm ${picked[q.id] === k ? "border-brand-500 bg-brand-50" : "border-slate-200 hover:bg-slate-50"}`}>
                  <input type="radio" name={`q-${q.id}`} value={k} className="mt-0.5 accent-brand-600" required onChange={() => setPicked((p) => ({ ...p, [q.id]: k }))} />
                  <span>{o}</span>
                </label>
              ))}
            </div>
          </li>
        ))}
      </ol>
      <div className="sticky bottom-0 flex items-center gap-3 border-t border-slate-200 bg-white/95 py-3 backdrop-blur">
        <button className="btn-primary" disabled={pending || answered < quiz.questions.length}>{pending ? "Đang chấm…" : "Nộp bài"}</button>
        <span className="text-sm text-slate-500">{answered}/{quiz.questions.length} câu đã trả lời</span>
        {state?.error && <span className="text-sm text-red-600">{state.error}</span>}
      </div>
    </form>
  );
}
