import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { hiresInCohorts, computeProgress, STATUS_LABEL, taskComplete, pendingReviews } from "@/lib/progress";
import { DAYS, READS_PER_DAY, TESTS, BOOTCAMP_DAYS } from "@/lib/curriculum";
import { Header, StatusBadge, STAFF_LINKS } from "@/components/header";

export default async function TrainerHome() {
  const user = await requireRole("trainer", "lead");
  const hires = await hiresInCohorts();
  const rows = hires.map((h) => ({ h, p: computeProgress(h) })).filter(({ p }) => p.status !== "graduated" || p.calendarDay <= 21);

  // What the trainer must do today: tests waiting to be graded on the day each hire is on.
  const toGrade = rows.flatMap(({ h, p }) => {
    if (p.status === "graduated") return [];
    const day = DAYS.find((d) => d.day === Math.min(p.unlockedDay, BOOTCAMP_DAYS));
    const test = day?.tasks.find((t) => t.type === "test");
    if (!test || taskComplete(h, test, day!.day)) return [];
    const prereqsDone = day!.tasks.filter((t) => t.type !== "test" && t.required).every((t) => taskComplete(h, t, day!.day));
    return [{ h, test, prereqsDone, retake: h.tests.get(test.testId!)?.passed === false }];
  });

  return (
    <>
      <Header user={user} links={STAFF_LINKS} />
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        <section className="card">
          <h1 className="text-xl font-bold">Cần chấm hôm nay</h1>
          {toGrade.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">Không có bài test nào đang chờ.</p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100">
              {toGrade.map(({ h, test, prereqsDone, retake }) => (
                <li key={h.user.id} className="flex flex-wrap items-center gap-3 py-2">
                  <span className="font-semibold">{h.user.name}</span>
                  <span className="text-sm text-slate-600">{TESTS[test.testId!].title}{retake ? " · thi lại" : ""}</span>
                  <span className={`text-xs ${prereqsDone ? "text-emerald-700" : "text-amber-700"}`}>
                    {prereqsDone ? "Đã xong các việc khác trong ngày" : "Còn việc khác chưa xong"}
                  </span>
                  <Link className="btn-primary ml-auto px-3 py-1" href={`/trainer/${h.user.id}#test-${test.testId}`}>Chấm</Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card overflow-x-auto">
          <h2 className="text-lg font-bold">Học viên</h2>
          <table className="mt-3 w-full min-w-[720px] text-sm">
            <thead className="text-left text-xs uppercase text-slate-500">
              <tr><th className="py-1">Học viên</th><th>Khóa</th><th>Trạng thái</th><th>Ngày lịch / đang làm</th><th>Đọc hôm nay</th><th>Luyện AI (TB)</th><th>Việc bắt buộc</th><th>Bài chờ duyệt</th><th></th></tr>
            </thead>
            <tbody>
              {rows.map(({ h, p }) => (
                <tr key={h.user.id} className="border-t border-slate-100">
                  <td className="py-2 font-semibold">{h.user.name}</td>
                  <td>{h.cohort?.name}</td>
                  <td><StatusBadge status={p.status} label={p.status === "behind" ? `Chậm ${p.daysBehind} ngày` : STATUS_LABEL[p.status]} /></td>
                  <td>{p.calendarDay} / {p.status === "graduated" ? "tốt nghiệp" : p.unlockedDay}</td>
                  <td className={p.status !== "graduated" && p.readsToday < READS_PER_DAY ? "text-amber-700" : ""}>{p.status === "graduated" ? "–" : `${p.readsToday}/${READS_PER_DAY}`}</td>
                  <td>{p.avgPracticeScore ?? "–"}</td>
                  <td>{p.completedTasks}/{p.totalTasks}</td>
                  <td className={pendingReviews(h) ? "font-semibold text-brand-700" : "text-slate-400"}>{pendingReviews(h)}</td>
                  <td><Link className="text-brand-600 hover:underline" href={`/trainer/${h.user.id}`}>Mở →</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </main>
    </>
  );
}
