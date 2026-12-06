import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { hiresInCohorts, computeProgress, quizBest, STATUS_LABEL, type Status } from "@/lib/progress";
import { daysBetween } from "@/lib/time";
import { RAMP, TESTS, TEST_ROWS, BOOTCAMP_DAYS, DAYS, type TestId } from "@/lib/curriculum";
import { Header, StatusBadge, STAFF_LINKS } from "@/components/header";

export default async function LeadDashboard() {
  const user = await requireRole("lead", "trainer");
  const hires = await hiresInCohorts();
  const rows = hires.map((h) => ({ h, p: computeProgress(h) }));
  const count = (s: Status) => rows.filter((r) => r.p.status === s).length;

  // Decisions the blueprint asks the lead to make: coach plan, cut, or celebrate.
  const decisions = rows.flatMap(({ h, p }) => {
    const out: { tone: "red" | "amber" | "green"; text: string }[] = [];
    const failed = [...h.tests.values()].filter((t) => !t.passed);
    if (failed.some((t) => t.testId === "grad" && t.attempts >= 2)) out.push({ tone: "red", text: "Trượt tốt nghiệp 2 lần → quyết định chấm dứt hoặc chuyển vai trò" });
    else if (p.blockedBy) out.push({ tone: "amber", text: `Bị chặn ở ${TESTS[p.blockedBy.testId].title}` });
    if (p.daysBehind >= 2) out.push({ tone: "amber", text: `Chậm ${p.daysBehind} ngày → kế hoạch coaching 2 tuần với mục tiêu rõ` });
    if (p.ramp && !p.ramp.gate1Passed && p.windowDay >= 35) out.push({ tone: "red", text: `Ngày ${p.windowDay}/60, chưa qua Cổng 1` });
    if (p.ramp?.gate1Passed && !p.ramp.gate2Passed) out.push({ tone: "green", text: "Qua Cổng 1 → khen trước team, mở Cổng 2" });
    return out.map((o) => ({ ...o, h }));
  });

  const graduatedRows = rows.filter((r) => r.p.ramp);

  // Factory metrics: is the pipeline producing graduates reliably, and where does it leak?
  const started = rows.filter((r) => r.p.status !== "not_started");
  const gradPassed = started.filter((r) => r.h.tests.get("grad")?.passed);
  const gateStats = (Object.keys(TESTS) as TestId[]).map((id) => {
    const taken = started.map((r) => r.h.tests.get(id)).filter(Boolean) as NonNullable<ReturnType<typeof started[number]["h"]["tests"]["get"]>>[];
    const passed = taken.filter((t) => t.passed);
    const firstTry = passed.filter((t) => t.attempts === 1);
    return { id, title: TESTS[id].title, taken: taken.length, passed: passed.length, firstTry: firstTry.length };
  });
  const rowFails = new Map<string, number>();
  for (const { h } of started)
    for (const t of h.tests.values())
      for (const r of TEST_ROWS[t.testId as TestId] ?? [])
        if (t.scorecard && t.scorecard[r.id] === false) rowFails.set(`${r.area}`, (rowFails.get(r.area) ?? 0) + 1);
  const weakest = [...rowFails.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const quizByDay = DAYS.flatMap((d) => d.tasks.filter((t) => t.type === "quiz").map((t) => {
    const bests = started.map((r) => quizBest(r.h, t.quizKey!)).filter(Boolean) as { percent: number }[];
    const avg = bests.length ? Math.round(bests.reduce((a, b) => a + b.percent, 0) / bests.length) : null;
    const passRate = bests.length ? Math.round((bests.filter((b) => b.percent >= (t.passPercent ?? 100)).length / bests.length) * 100) : null;
    return { day: d.day, avg, passRate, n: bests.length, passPercent: t.passPercent };
  }));
  const gradDays = gradPassed.map((r) => daysBetween(r.h.cohort?.startDate ?? "", r.h.tests.get("grad")!.gradedAt.toISOString().slice(0, 10))).filter((n) => Number.isFinite(n));
  const avgGradDay = gradDays.length ? (gradDays.reduce((a, b) => a + b, 0) / gradDays.length).toFixed(1) : null;

  return (
    <>
      <Header user={user} links={STAFF_LINKS} />
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        <h1 className="text-2xl font-bold">Dashboard EC New</h1>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {(["on_track", "behind", "blocked", "graduated", "not_started"] as Status[]).map((s) => (
            <div key={s} className="card p-4">
              <p className="text-xs font-semibold uppercase text-slate-500">{STATUS_LABEL[s]}</p>
              <p className="mt-1 text-3xl font-bold tabular-nums">{count(s)}</p>
            </div>
          ))}
        </div>

        <section className="card">
          <h2 className="text-lg font-bold">Cần quyết định</h2>
          {decisions.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">Không có gì cần quyết định hôm nay.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {decisions.map((d, i) => (
                <li key={i} className={`flex flex-wrap items-center gap-3 rounded-lg p-3 text-sm ${d.tone === "red" ? "bg-red-50" : d.tone === "amber" ? "bg-amber-50" : "bg-emerald-50"}`}>
                  <b>{d.h.user.name}</b>
                  <span>{d.text}</span>
                  <Link className="ml-auto text-brand-600 hover:underline" href={`/trainer/${d.h.user.id}`}>Mở →</Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card">
          <h2 className="text-lg font-bold">Chất lượng dây chuyền</h2>
          <p className="text-sm text-slate-500">Mục tiêu: mỗi khóa cho ra EC đạt chuẩn một cách dự đoán được. Ba câu hỏi: bao nhiêu người ra lò, họ trượt ở đâu, và kiến thức có vào không.</p>
          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">Hiệu suất ra lò</p>
              <p className="mt-1 text-3xl font-bold tabular-nums">{started.length ? Math.round((gradPassed.length / started.length) * 100) : 0}%</p>
              <p className="text-sm text-slate-600">{gradPassed.length}/{started.length} học viên đã bắt đầu đã tốt nghiệp{avgGradDay && <> · trung bình ngày {avgGradDay}</>}</p>
              <table className="mt-3 w-full text-sm">
                <thead className="text-left text-xs uppercase text-slate-500"><tr><th className="py-1">Cổng</th><th>Đạt</th><th>Đạt lần 1</th></tr></thead>
                <tbody>
                  {gateStats.map((g) => (
                    <tr key={g.id} className="border-t border-slate-100">
                      <td className="py-1">{g.title.split(" (")[0]}</td>
                      <td>{g.taken ? `${g.passed}/${g.taken}` : "–"}</td>
                      <td>{g.taken ? `${Math.round((g.firstTry / g.taken) * 100)}%` : "–"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">Trượt nhiều nhất (dòng phiếu chấm)</p>
              {weakest.length === 0 ? (
                <p className="mt-2 text-sm text-slate-500">Chưa có dữ liệu chấm theo dòng.</p>
              ) : (
                <ul className="mt-2 space-y-1.5">
                  {weakest.map(([area, n]) => (
                    <li key={area} className="flex items-center gap-2 text-sm">
                      <div className="h-2 rounded-full bg-red-400" style={{ width: `${Math.max(8, (n / weakest[0][1]) * 100)}px` }} />
                      <span className="flex-1">{area}</span>
                      <span className="tabular-nums text-slate-500">{n}</span>
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-2 text-xs text-slate-500">Dòng nào trượt nhiều → sửa bài học và drill của ngày đó cho khóa sau.</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">Kiểm tra kiến thức (điểm cao nhất)</p>
              <table className="mt-2 w-full text-sm">
                <thead className="text-left text-xs uppercase text-slate-500"><tr><th className="py-1">Ngày</th><th>TB</th><th>Đạt ≥{quizByDay[0]?.passPercent ?? 80}%</th><th>n</th></tr></thead>
                <tbody>
                  {quizByDay.map((q) => (
                    <tr key={q.day} className="border-t border-slate-100">
                      <td className="py-1">Ngày {q.day}</td>
                      <td className={q.avg !== null && q.avg < (q.passPercent ?? 80) ? "font-semibold text-amber-700" : ""}>{q.avg !== null ? `${q.avg}%` : "–"}</td>
                      <td>{q.passRate !== null ? `${q.passRate}%` : "–"}</td>
                      <td className="text-slate-500">{q.n}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="card overflow-x-auto">
          <h2 className="text-lg font-bold">Bootcamp</h2>
          <table className="mt-3 w-full min-w-[640px] text-sm">
            <thead className="text-left text-xs uppercase text-slate-500">
              <tr><th className="py-1">Học viên</th><th>Khóa</th><th>Trạng thái</th><th>Tiến độ</th><th>Luyện AI (TB)</th><th>Ngày cửa sổ</th></tr>
            </thead>
            <tbody>
              {rows.filter((r) => !r.p.ramp).map(({ h, p }) => (
                <tr key={h.user.id} className="border-t border-slate-100">
                  <td className="py-2 font-semibold"><Link href={`/trainer/${h.user.id}`} className="hover:underline">{h.user.name}</Link></td>
                  <td>{h.cohort?.name}</td>
                  <td><StatusBadge status={p.status} label={STATUS_LABEL[p.status]} /></td>
                  <td>
                    <div className="h-2 w-32 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-brand-500" style={{ width: `${(p.completedTasks / p.totalTasks) * 100}%` }} /></div>
                    <span className="text-xs text-slate-500">Ngày {p.unlockedDay}/{BOOTCAMP_DAYS} · lịch ngày {p.calendarDay}</span>
                  </td>
                  <td>{p.avgPracticeScore ?? "–"}</td>
                  <td>{p.windowDay}/60</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="card overflow-x-auto">
          <h2 className="text-lg font-bold">Ramp sau tốt nghiệp</h2>
          <table className="mt-3 w-full min-w-[640px] text-sm">
            <thead className="text-left text-xs uppercase text-slate-500">
              <tr><th className="py-1">EC</th><th>Cổng 1</th><th>Cổng 2</th><th>Hội thoại/ngày (TB 7 ngày)</th><th>Bước tiếp theo (7 ngày)</th><th>Chốt (7 ngày)</th><th>Mất SLA</th></tr>
            </thead>
            <tbody>
              {graduatedRows.map(({ h, p }) => {
                const l = p.ramp!.last7;
                const sum = (k: "conversations" | "nextSteps" | "closes" | "slaLosses") => l.reduce((a, x) => a + x[k], 0);
                return (
                  <tr key={h.user.id} className="border-t border-slate-100">
                    <td className="py-2 font-semibold"><Link href={`/trainer/${h.user.id}`} className="hover:underline">{h.user.name}</Link></td>
                    <td>{p.ramp!.gate1Passed ? "✓" : `${p.ramp!.gate1QualifyingDays}/${RAMP.gate1.daysNeeded}`}</td>
                    <td>{p.ramp!.gate2Passed ? "✓" : "–"}</td>
                    <td>{l.length ? Math.round((sum("conversations") / l.length) * 10) / 10 : "–"}</td>
                    <td>{sum("nextSteps")}</td>
                    <td>{sum("closes")}</td>
                    <td className={sum("slaLosses") ? "text-red-600" : ""}>{sum("slaLosses")}</td>
                  </tr>
                );
              })}
              {graduatedRows.length === 0 && <tr><td colSpan={7} className="py-2 text-slate-500">Chưa có EC nào tốt nghiệp.</td></tr>}
            </tbody>
          </table>
        </section>
      </main>
    </>
  );
}
