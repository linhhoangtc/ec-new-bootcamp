import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { loadHire, computeProgress, dayComplete, computeReadiness, STATUS_LABEL } from "@/lib/progress";
import { DAYS, TESTS, TEST_ROWS, SECTION_LABEL, RAMP, type TestId, type Section } from "@/lib/curriculum";
import { PERSONAS } from "@/lib/personas";
import { Header, StatusBadge, STAFF_LINKS } from "@/components/header";
import { GradeTestForm, ScorecardForm, NoteForm, ReviewReportForm } from "@/components/staff-forms";
import { ReadinessPanel, QuizTable } from "@/components/readiness";
import { formatVN } from "@/lib/time";

export default async function HireDetail({ params }: PageProps<"/trainer/[id]">) {
  const user = await requireRole("trainer", "lead");
  const { id } = await params;
  const data = await loadHire(Number(id));
  if (!data || data.user.role !== "hire") notFound();
  const p = computeProgress(data);
  const testIds = Object.keys(TESTS) as TestId[];

  return (
    <>
      <Header user={user} links={STAFF_LINKS} />
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        <Link href="/trainer" className="text-sm text-brand-600 hover:underline">← Tất cả học viên</Link>
        <section className="card">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold">{data.user.name}</h1>
            <StatusBadge status={p.status} label={STATUS_LABEL[p.status]} />
          </div>
          <p className="mt-1 text-sm text-slate-600">
            {data.cohort?.name} · bắt đầu {data.cohort ? formatVN(data.cohort.startDate) : "–"} · ngày lịch {p.calendarDay} · ngày {p.windowDay}/60 · {p.completedTasks}/{p.totalTasks} việc bắt buộc
          </p>
          <ol className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-6">
            {DAYS.map((d) => (
              <li key={d.day} className={`rounded-lg border p-2 text-center text-xs ${dayComplete(data, d.day) ? "border-emerald-200 bg-emerald-50" : d.day === p.unlockedDay ? "border-brand-500" : "border-slate-200 text-slate-400"}`}>
                <b className="block">Ngày {d.day}</b>
                {dayComplete(data, d.day) ? "Xong" : d.day === p.unlockedDay ? "Đang làm" : "–"}
              </li>
            ))}
          </ol>
        </section>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="card">
            <h2 className="text-lg font-bold">Mức sẵn sàng theo 9 năng lực</h2>
            <p className="text-sm text-slate-500">Từ bài test gần nhất chấm năng lực đó và điểm luyện phụ huynh AI cao nhất.</p>
            <div className="mt-3"><ReadinessPanel rows={computeReadiness(data)} /></div>
          </section>
          <section className="card">
            <h2 className="text-lg font-bold">Kiểm tra kiến thức</h2>
            <div className="mt-3"><QuizTable data={data} /></div>
          </section>
        </div>

        <section className="card">
          <h2 className="text-lg font-bold">Bài nộp theo ngày</h2>
          <p className="text-sm text-slate-500">Mỗi việc học viên phải viết kết quả. Yêu cầu làm lại sẽ mở lại việc đó và có thể chặn ngày tiếp theo.</p>
          {DAYS.map((d) => {
            const items = d.tasks.filter((t) => t.type === "report" && data.reports.has(t.id));
            if (items.length === 0) return null;
            return (
              <div key={d.day} className="mt-4">
                <p className="text-sm font-semibold text-brand-700">Ngày {d.day} · {d.title}</p>
                <ul className="mt-2 space-y-3">
                  {items.map((t) => {
                    const r = data.reports.get(t.id)!;
                    return (
                      <li key={t.id} className={`rounded-xl border p-3 ${r.status === "submitted" ? "border-brand-200 bg-brand-50" : r.status === "redo" ? "border-red-200 bg-red-50" : "border-slate-200"}`}>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold">{t.title}</p>
                          <span className="text-xs text-slate-500">{r.status === "submitted" ? "Chờ duyệt" : r.status === "approved" ? "Đã duyệt" : "Đã yêu cầu làm lại"} · {r.submittedAt.toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short", timeStyle: "short" })}</span>
                        </div>
                        <p className="mt-1 text-xs text-slate-500">{t.prompt}</p>
                        <p className="mt-2 whitespace-pre-wrap text-sm">{r.body}</p>
                        {r.link && <a className="mt-1 block break-all text-sm text-brand-600 underline" href={r.link} target="_blank" rel="noreferrer">{r.link}</a>}
                        {r.reviewerNote && <p className="mt-1 text-sm text-slate-600">Nhận xét: {r.reviewerNote}</p>}
                        <ReviewReportForm hireId={data.user.id} taskId={t.id} status={r.status} />
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
          {data.reports.size === 0 && <p className="mt-2 text-sm text-slate-500">Chưa có bài nộp.</p>}
        </section>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="space-y-4">
            {testIds.filter((t) => t !== "grad").map((t) => {
              const r = data.tests.get(t);
              return (
                <div key={t} id={`test-${t}`} className="card">
                  <div className="flex items-center gap-2">
                    <h2 className="font-bold">{TESTS[t].title}</h2>
                    {r && <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${r.passed ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-700"}`}>{r.passed ? "Đạt" : "Chưa đạt"} · lần {r.attempts}</span>}
                  </div>
                  <p className="text-sm text-slate-600">Ngày {TESTS[t].day}: {TESTS[t].covers}</p>
                  {r?.notes && <p className="mt-2 rounded-lg bg-slate-50 p-2 text-sm">{r.notes}</p>}
                  <div className="mt-3"><ScorecardForm hireId={data.user.id} testId={t} rows={TEST_ROWS[t]} initial={r?.scorecard} label={r ? "Chấm lại" : "Lưu kết quả"} /></div>
                </div>
              );
            })}
          </section>

          <section className="space-y-4">
            <div id="test-grad" className="card">
              <h2 className="font-bold">{TESTS.grad.title}</h2>
              {data.submission ? (
                <p className="text-sm text-slate-600">
                  Cuộc gọi đã nộp: <a className="text-brand-600 underline" href={data.submission.url1} target="_blank" rel="noreferrer">1</a> ·{" "}
                  <a className="text-brand-600 underline" href={data.submission.url2} target="_blank" rel="noreferrer">2</a>
                </p>
              ) : (
                <p className="text-sm text-amber-700">Học viên chưa nộp 2 cuộc gọi thật (việc ngày 6).</p>
              )}
              <div className="mt-3"><ScorecardForm hireId={data.user.id} testId="grad" rows={TEST_ROWS.grad} initial={data.tests.get("grad")?.scorecard} label="Lưu kết quả tốt nghiệp" /></div>
            </div>

            {p.ramp && (
              <div className="card">
                <h2 className="font-bold">Cổng ramp</h2>
                <p className="text-sm text-slate-600">{RAMP.gate1.title}: {p.ramp.gate1QualifyingDays}/{RAMP.gate1.daysNeeded} ngày đạt {p.ramp.gate1Passed && "✓"}</p>
                <div className="mt-3"><GradeTestForm hireId={data.user.id} testId="gate2" label={RAMP.gate2.title} /></div>
              </div>
            )}

            <div className="card">
              <h2 className="font-bold">Ghi chú cho học viên</h2>
              <p className="text-sm text-slate-500">Học viên thấy ghi chú này trên trang Hôm nay, và Coach Mai dùng nó để nhắc.</p>
              <div className="mt-3"><NoteForm hireId={data.user.id} /></div>
              <ul className="mt-3 space-y-2 text-sm">
                {data.notes.map((n) => <li key={n.id} className="rounded-lg bg-slate-50 p-2">{n.body}</li>)}
              </ul>
            </div>

            <div className="card">
              <h2 className="font-bold">Luyện với phụ huynh AI</h2>
              <ul className="mt-2 space-y-2 text-sm">
                {data.practice.slice(0, 8).map((s) => (
                  <li key={s.id} className="rounded-lg bg-slate-50 p-2">
                    <b>{s.score}/10</b> · {SECTION_LABEL[s.section as Section] ?? s.section} · {PERSONAS.find((x) => x.id === s.persona)?.name} ({s.difficulty === "hard" ? "khó" : "dễ"})
                    <span className="block text-slate-600">Cần sửa: {s.feedback.oneFix}</span>
                  </li>
                ))}
                {data.practice.length === 0 && <li className="text-slate-500">Chưa có phiên nào.</li>}
              </ul>
            </div>

            {data.survey && user.role === "trainer" && (
              <div className="card">
                <h2 className="font-bold">Khảo sát ngày 6 (riêng tư)</h2>
                <dl className="mt-2 space-y-2 text-sm">
                  {Object.entries(data.survey.answers).map(([k, v]) => (
                    <div key={k}><dt className="text-xs font-semibold uppercase text-slate-500">{k.replace(/\d/, "")}</dt><dd>{v}</dd></div>
                  ))}
                </dl>
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  );
}
