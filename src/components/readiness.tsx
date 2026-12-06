import type { HireData, Readiness } from "@/lib/progress";
import { quizBest } from "@/lib/progress";
import { DAYS, TESTS } from "@/lib/curriculum";

export function ReadinessPanel({ rows, compact = false }: { rows: Readiness[]; compact?: boolean }) {
  const ready = rows.filter((r) => r.tested === "pass").length;
  return (
    <div>
      <div className="flex items-center gap-3">
        <div className="h-2 flex-1 rounded-full bg-slate-100">
          <div className="h-2 rounded-full bg-brand-gradient" style={{ width: `${(ready / rows.length) * 100}%` }} />
        </div>
        <span className="text-sm font-semibold tabular-nums">{ready}/{rows.length} đã đạt</span>
      </div>
      <ul className={`mt-3 grid gap-1.5 ${compact ? "grid-cols-1" : "sm:grid-cols-1"}`}>
        {rows.map((r) => (
          <li key={r.id} className="flex items-center gap-2 text-sm">
            <span
              className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                r.tested === "pass" ? "bg-emerald-500 text-white" : r.tested === "fail" ? "bg-red-500 text-white" : "border border-slate-300 text-slate-400"
              }`}
              aria-label={r.tested === "pass" ? "Đạt" : r.tested === "fail" ? "Chưa đạt" : "Chưa kiểm tra"}
            >
              {r.tested === "pass" ? "✓" : r.tested === "fail" ? "!" : ""}
            </span>
            <span className="flex-1">{r.area}</span>
            <span className="text-xs text-slate-500">
              {r.tested ? `${TESTS[r.testedIn!].title.split(" (")[0]}` : "chưa test"}
              {r.practiceBest !== null && <> · AI {r.practiceBest}/10</>}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function QuizTable({ data }: { data: HireData }) {
  const quizTasks = DAYS.flatMap((d) => d.tasks.filter((t) => t.type === "quiz").map((t) => ({ ...t, day: d.day })));
  return (
    <table className="w-full text-sm">
      <thead className="text-left text-xs uppercase text-slate-500">
        <tr><th className="py-1">Bài</th><th>Cao nhất</th><th>Lần làm</th><th>Trạng thái</th></tr>
      </thead>
      <tbody>
        {quizTasks.map((t) => {
          const best = quizBest(data, t.quizKey!);
          const n = data.quizzes.filter((q) => q.quizKey === t.quizKey).length;
          const passed = best !== null && best.percent >= (t.passPercent ?? 100);
          return (
            <tr key={t.id} className="border-t border-slate-100">
              <td className="py-1.5">Ngày {t.day} · ≥{t.passPercent}%</td>
              <td className={`font-semibold ${best ? (passed ? "text-emerald-700" : "text-amber-700") : "text-slate-400"}`}>{best ? `${best.percent}%` : "–"}</td>
              <td>{n}</td>
              <td>{!best ? <span className="text-slate-400">chưa làm</span> : passed ? <span className="text-emerald-700">Đạt</span> : <span className="text-amber-700">Chưa đạt</span>}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
