import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { loadHire, computeProgress, taskComplete, practicePassedCount, dayComplete, quizBest, computeReadiness, STATUS_LABEL } from "@/lib/progress";
import { slugify } from "@/lib/slug";
import { ReadinessPanel } from "@/components/readiness";
import { coachFor, TOUR_STEPS } from "@/lib/coach";
import { aiConfigured } from "@/lib/ai";
import { DAYS, READS_PER_DAY, SCRIPT, SCRIPT_SOURCE, SECTION_LABEL, TESTS, RAMP, BOOTCAMP_DAYS, type Section, type Task } from "@/lib/curriculum";
import { addReads, toggleTask } from "@/app/actions";
import { Header, StatusBadge, HIRE_LINKS } from "@/components/header";
import { CoachPanel } from "@/components/coach";
import { DialLogForm, SubmitCallsForm, ReportForm } from "@/components/hire-forms";
import { dayKey, formatVN } from "@/lib/time";
import type { HireData } from "@/lib/progress";

const DAY_SECTIONS: Record<number, Section[]> = { 1: ["intro"], 2: ["discovery"], 3: ["pitch"], 4: ["close"], 5: ["objections"] };

export default async function HirePage({ searchParams }: PageProps<"/hoc-vien">) {
  const user = await requireRole("hire");
  const data = (await loadHire(user.id))!;
  const p = computeProgress(data);
  const coach = coachFor(data, p);
  const sp = await searchParams;
  const graduated = p.status === "graduated";
  const viewDay = sp.day !== undefined ? Math.max(0, Math.min(BOOTCAMP_DAYS, Number(sp.day))) : Math.min(p.activeDay, BOOTCAMP_DAYS);
  const day = DAYS.find((d) => d.day === viewDay)!;
  const open = viewDay <= p.unlockedDay && viewDay <= Math.max(p.calendarDay, 0);

  return (
    <>
      <Header user={user} links={HIRE_LINKS} />
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        <CoachPanel view={coach} tourSteps={TOUR_STEPS} aiReady={aiConfigured()} />

        <section className="card">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-lg font-bold">Lộ trình {BOOTCAMP_DAYS} ngày</h2>
            <StatusBadge status={p.status} label={STATUS_LABEL[p.status]} />
            <span className="text-sm text-slate-500">
              {data.cohort?.name} · ngày {p.windowDay}/60 của cửa sổ hiệu suất · {p.completedTasks}/{p.totalTasks} việc bắt buộc
            </span>
          </div>
          <ol className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-6">
            {DAYS.map((d) => {
              const complete = dayComplete(data, d.day);
              const locked = d.day > p.unlockedDay || d.day > Math.max(p.calendarDay, 0);
              const current = d.day === viewDay;
              return (
                <li key={d.day}>
                  <Link
                    href={`/hoc-vien?day=${d.day}`}
                    className={`block rounded-xl border p-2 text-center text-xs transition ${
                      current ? "border-brand-500 ring-2 ring-brand-100" : "border-slate-200"
                    } ${complete ? "bg-emerald-50" : locked ? "bg-slate-50 text-slate-400" : "bg-white"}`}
                  >
                    <span className="block text-base font-bold">{complete ? "✓" : locked ? "🔒" : d.day}</span>
                    <span className="block truncate">Ngày {d.day}</span>
                    <span className="block truncate text-[11px] text-slate-500">{d.title}</span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>

        {graduated && sp.day === undefined ? (
          <RampSection data={data} />
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
            <section className="card">
              <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">Ngày {day.day}</p>
              <h2 className="text-xl font-bold">{day.title}</h2>
              <p className="mt-1 text-slate-600">{day.focus}</p>
              {open && (
                <Link href={`/hoc-vien/bai-hoc/${day.day}`} className="btn-ghost mt-3">Mở bài học ngày {day.day} →</Link>
              )}
              <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                <p className="rounded-lg bg-slate-50 p-3"><b>Sáng (lớp học):</b> {day.morning}</p>
                <p className="rounded-lg bg-slate-50 p-3"><b>Chiều:</b> {day.afternoon}</p>
              </div>
              {!open && (
                <p className="mt-4 rounded-lg bg-slate-100 p-3 text-sm text-slate-600">
                  🔒 Ngày này chưa mở. Nó mở khi bạn hoàn thành ngày {p.unlockedDay} và đến đúng ngày theo lịch khóa
                  {data.cohort ? ` (khóa bắt đầu ${formatVN(data.cohort.startDate)})` : ""}.
                </p>
              )}
              <ul className="mt-5 divide-y divide-slate-100">
                {day.tasks.map((t) => (
                  <TaskRow key={t.id} task={t} day={day.day} data={data} open={open} />
                ))}
              </ul>
            </section>
            <aside className="space-y-6">
              {(DAY_SECTIONS[day.day] ?? []).length > 0 && (
                <section className="card">
                  <h3 className="font-bold">Kịch bản hôm nay</h3>
                  <p className="text-xs text-slate-500">Trích từ kịch bản tư vấn TeenCare. <a className="underline" href={SCRIPT_SOURCE} target="_blank" rel="noreferrer">Bản đầy đủ</a>.</p>
                  {DAY_SECTIONS[day.day].map((sec) => (
                    <div key={sec} className="mt-3">
                      <p className="text-sm font-semibold text-brand-700">{SECTION_LABEL[sec]}</p>
                      <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-700">
                        {SCRIPT.find((s) => s.section === sec)?.steps.map((x, i) => <li key={i}>{x}</li>)}
                      </ul>
                    </div>
                  ))}
                </section>
              )}
              <section className="card">
                <h3 className="font-bold">Mức sẵn sàng của bạn</h3>
                <p className="text-xs text-slate-500">9 năng lực cần đạt để tốt nghiệp, theo bài test gần nhất.</p>
                <div className="mt-3"><ReadinessPanel rows={computeReadiness(data)} compact /></div>
              </section>
              {data.notes.length > 0 && (
                <section className="card">
                  <h3 className="font-bold">Ghi chú từ trainer</h3>
                  <ul className="mt-2 space-y-2 text-sm">
                    {data.notes.slice(0, 5).map((n) => (
                      <li key={n.id} className="rounded-lg bg-slate-50 p-2">{n.body}</li>
                    ))}
                  </ul>
                </section>
              )}
              <section className="card text-sm text-slate-600">
                <h3 className="mb-1 font-bold text-slate-900">Quy tắc bootcamp</h3>
                <ul className="list-disc space-y-1 pl-5">
                  <li>Đọc to kịch bản {READS_PER_DAY} lần mỗi ngày. Chán là đúng.</li>
                  <li>Không sửa kịch bản trước khi thuộc lòng.</li>
                  <li>Mỗi ngày chỉ mở khi ngày trước xong và đạt test.</li>
                  <li>Trượt tốt nghiệp: làm lại ngày 4–5, thi lại ngày 8.</li>
                </ul>
              </section>
            </aside>
          </div>
        )}
      </main>
    </>
  );
}

function TaskRow({ task, day, data, open }: { task: Task; day: number; data: HireData; open: boolean }) {
  const done = taskComplete(data, task, day);
  const box = (
    <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-xs ${done ? "border-emerald-500 bg-emerald-500 text-white" : "border-slate-300"}`}>
      {done ? "✓" : ""}
    </span>
  );
  const title = (
    <div className="min-w-0 flex-1">
      <p className={`font-medium ${done ? "text-slate-500 line-through decoration-slate-300" : ""}`}>{task.title}</p>
      {task.detail && <p className="text-sm text-slate-500">{task.detail}</p>}
      {task.lessonAnchor && open && (
        <Link href={`/hoc-vien/bai-hoc/${day}#${slugify(task.lessonAnchor)}`} className="mt-1 inline-block text-xs font-semibold text-brand-700 hover:underline">
          Xem phần này trong bài học →
        </Link>
      )}
    </div>
  );

  let control: React.ReactNode = null;
  if (task.type === "check") {
    control = (
      <form action={toggleTask}>
        <input type="hidden" name="taskId" value={task.id} />
        <button className="btn-ghost px-3 py-1" disabled={!open}>{done ? "Bỏ đánh dấu" : "Xong"}</button>
      </form>
    );
  } else if (task.type === "report") {
    const r = data.reports.get(task.id);
    control = (
      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${!r ? "bg-slate-100 text-slate-600" : r.status === "redo" ? "bg-red-100 text-red-700" : r.status === "approved" ? "bg-emerald-100 text-emerald-800" : "bg-brand-100 text-brand-700"}`}>
        {!r ? "Chưa nộp" : r.status === "redo" ? "Làm lại" : r.status === "approved" ? "Đã duyệt" : "Đã nộp"}
      </span>
    );
  } else if (task.type === "quiz") {
    const best = quizBest(data, task.quizKey!);
    control = (
      <div className="flex items-center gap-2">
        <span className={`text-sm font-semibold tabular-nums ${best ? (done ? "text-emerald-700" : "text-amber-700") : "text-slate-500"}`}>{best ? `${best.percent}%` : "chưa làm"}</span>
        {open && <Link className="btn-primary px-3 py-1" href={`/hoc-vien/quiz/${task.quizKey}`}>{best ? "Làm lại" : "Làm bài"}</Link>}
      </div>
    );
  } else if (task.type === "reads") {
    const n = data.reads.get(day) ?? 0;
    control = (
      <div className="flex items-center gap-2">
        <span className="w-14 text-right text-sm font-semibold tabular-nums">{n}/{READS_PER_DAY}</span>
        {[-1, 1, 5].map((k) => (
          <form key={k} action={addReads}>
            <input type="hidden" name="day" value={day} />
            <input type="hidden" name="n" value={k} />
            <button className={k > 0 ? "btn-primary px-3 py-1" : "btn-ghost px-3 py-1"} disabled={!open} aria-label={`${k > 0 ? "Thêm" : "Bớt"} ${Math.abs(k)} lần đọc`}>
              {k > 0 ? `+${k}` : "−1"}
            </button>
          </form>
        ))}
      </div>
    );
  } else if (task.type === "practice") {
    control = (
      <div className="flex items-center gap-2">
        <span className="text-sm font-semibold tabular-nums">{practicePassedCount(data, task)}/{task.sessions} đạt</span>
        {open && <Link className="btn-primary px-3 py-1" href={`/hoc-vien/luyen-tap?section=${task.section}`}>Luyện</Link>}
      </div>
    );
  } else if (task.type === "test") {
    const r = data.tests.get(task.testId!);
    control = (
      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${r ? (r.passed ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-700") : "bg-slate-100 text-slate-600"}`}>
        {r ? (r.passed ? "Đạt" : `Chưa đạt (lần ${r.attempts})`) : "Trainer sẽ chấm"}
      </span>
    );
  }

  return (
    <li id={`task-${task.id}`} className="py-3">
      <div className="flex items-start gap-3">
        {box}
        {title}
        {control}
      </div>
      {task.type === "test" && data.tests.get(task.testId!)?.notes && (
        <p className="ml-8 mt-2 rounded-lg bg-slate-50 p-2 text-sm text-slate-700">
          <b>{TESTS[task.testId!].title}:</b> {data.tests.get(task.testId!)!.notes}
        </p>
      )}
      {task.type === "report" && (open || data.reports.has(task.id)) && (
        <div className="ml-8 mt-3">
          <ReportForm
            taskId={task.id}
            prompt={task.prompt ?? ""}
            minChars={task.minChars ?? 0}
            link={task.link}
            linkLabel={task.linkLabel}
            open={open}
            report={(() => {
              const r = data.reports.get(task.id);
              return r ? { body: r.body, link: r.link, status: r.status, reviewerNote: r.reviewerNote } : null;
            })()}
          />
        </div>
      )}
      {task.type === "dials" && open && (
        <div className="ml-8 mt-3">
          <DialLogForm bootcampDay={day} defaults={data.dialLogs.find((l) => l.logDate === dayKey()) ?? undefined} />
        </div>
      )}
      {task.type === "submission" && open && !done && (
        <div className="ml-8 mt-3">
          <SubmitCallsForm />
        </div>
      )}
      {task.type === "submission" && data.submission && (
        <p className="ml-8 mt-2 text-sm text-slate-600">
          Đã nộp: <a className="text-brand-600 underline" href={data.submission.url1} target="_blank" rel="noreferrer">cuộc gọi 1</a>,{" "}
          <a className="text-brand-600 underline" href={data.submission.url2} target="_blank" rel="noreferrer">cuộc gọi 2</a>
        </p>
      )}
    </li>
  );
}

function RampSection({ data }: { data: HireData }) {
  const p = computeProgress(data);
  const r = p.ramp!;
  const today = dayKey();
  return (
    <section id="ramp" className="card">
      <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Sau bootcamp · hunt mode</p>
      <h2 className="text-xl font-bold">Cổng ramp đến toàn bộ lượng lead</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className={`rounded-xl border p-4 ${r.gate1Passed ? "border-emerald-300 bg-emerald-50" : "border-slate-200"}`}>
          <p className="font-semibold">{RAMP.gate1.title} {r.gate1Passed && "✓"}</p>
          <p className="text-sm text-slate-600">{RAMP.gate1.rule}. Tối đa {RAMP.gate1.connectCap} kết nối/ngày.</p>
          <div className="mt-3 h-2 rounded-full bg-slate-100">
            <div className="h-2 rounded-full bg-emerald-500" style={{ width: `${Math.min(100, (r.gate1QualifyingDays / RAMP.gate1.daysNeeded) * 100)}%` }} />
          </div>
          <p className="mt-1 text-sm font-semibold">{r.gate1QualifyingDays}/{RAMP.gate1.daysNeeded} ngày đạt</p>
        </div>
        <div className={`rounded-xl border p-4 ${r.gate2Passed ? "border-emerald-300 bg-emerald-50" : "border-slate-200"}`}>
          <p className="font-semibold">{RAMP.gate2.title} {r.gate2Passed && "✓"}</p>
          <p className="text-sm text-slate-600">{RAMP.gate2.rule}. Tối đa {RAMP.gate2.connectCap} kết nối/ngày. Sales lead xác nhận.</p>
        </div>
      </div>
      <h3 className="mt-6 font-bold">Nhật ký gọi hôm nay ({formatVN(today)})</h3>
      <div className="mt-2">
        <DialLogForm bootcampDay={null} defaults={data.dialLogs.find((l) => l.logDate === today) ?? undefined} />
      </div>
      <h3 className="mt-6 font-bold">7 ngày gần nhất</h3>
      <table className="mt-2 w-full text-sm">
        <thead className="text-left text-xs uppercase text-slate-500">
          <tr><th className="py-1">Ngày</th><th>Gọi</th><th>Kết nối</th><th>Hội thoại</th><th>Bước tiếp</th><th>Chốt</th><th>SLA</th></tr>
        </thead>
        <tbody>
          {r.last7.map((l) => (
            <tr key={l.logDate} className="border-t border-slate-100">
              <td className="py-1.5">{formatVN(l.logDate)}</td><td>{l.dials}</td><td>{l.connects}</td>
              <td className={l.conversations >= RAMP.gate1.minConversations ? "font-semibold text-emerald-700" : ""}>{l.conversations}</td>
              <td>{l.nextSteps}</td><td>{l.closes}</td><td className={l.slaLosses ? "text-red-600" : ""}>{l.slaLosses}</td>
            </tr>
          ))}
          {r.last7.length === 0 && <tr><td colSpan={7} className="py-2 text-slate-500">Chưa có nhật ký.</td></tr>}
        </tbody>
      </table>
      {!data.survey && (
        <p className="mt-4 text-sm">
          <Link href="/hoc-vien/khao-sat" className="font-semibold text-brand-600 hover:underline">Trả lời khảo sát ngày 6 →</Link>
        </p>
      )}
    </section>
  );
}
