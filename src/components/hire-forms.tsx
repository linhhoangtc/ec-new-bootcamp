"use client";

import { useActionState } from "react";
import { useState } from "react";
import { logDials, submitCalls, submitSurvey, submitReport, type FormState } from "@/app/actions";

type Report = { body: string; link: string | null; status: "submitted" | "approved" | "redo"; reviewerNote: string | null };

const STATUS_TEXT = { submitted: "Đã nộp · chờ trainer xem", approved: "Trainer đã duyệt", redo: "Trainer yêu cầu làm lại" } as const;

export function ReportForm({
  taskId,
  prompt,
  minChars,
  link,
  linkLabel,
  open,
  report,
}: {
  taskId: string;
  prompt: string;
  minChars: number;
  link?: "required" | "optional";
  linkLabel?: string;
  open: boolean;
  report: Report | null;
}) {
  const [state, action, pending] = useActionState(submitReport, undefined);
  const [editing, setEditing] = useState(!report || report.status === "redo");
  const [count, setCount] = useState((state?.values?.body ?? report?.body ?? "").length);
  const showForm = open && (editing || (state?.error && true));

  return (
    <div className="space-y-2">
      <p className="rounded-lg bg-brand-50 p-2 text-sm text-slate-700"><b>Cần nộp:</b> {prompt}</p>
      {report && (
        <div className={`rounded-lg border p-2 text-sm ${report.status === "redo" ? "border-red-200 bg-red-50" : report.status === "approved" ? "border-emerald-200 bg-emerald-50" : "border-slate-200 bg-white"}`}>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{STATUS_TEXT[report.status]}</p>
          {report.reviewerNote && <p className="mt-1 font-medium text-slate-800">Trainer: {report.reviewerNote}</p>}
          {!editing && (
            <>
              <p className="mt-1 whitespace-pre-wrap text-slate-700">{report.body}</p>
              {report.link && (
                <a className="mt-1 block break-all text-brand-600 underline" href={report.link} target="_blank" rel="noreferrer">{report.link}</a>
              )}
              {open && <button type="button" className="mt-2 text-sm font-semibold text-brand-600 hover:underline" onClick={() => setEditing(true)}>Sửa và nộp lại</button>}
            </>
          )}
        </div>
      )}
      {showForm && (
        <form action={action} className="space-y-2">
          <input type="hidden" name="taskId" value={taskId} />
          <textarea
            className="input min-h-28"
            name="body"
            defaultValue={state?.values?.body ?? report?.body ?? ""}
            onChange={(e) => setCount(e.target.value.trim().length)}
            placeholder="Viết kết quả của bạn ở đây…"
            required
          />
          {link && (
            <input className="input" name="link" type="url" defaultValue={state?.values?.link ?? report?.link ?? ""} placeholder={`${linkLabel ?? "Link"}${link === "optional" ? " (không bắt buộc)" : ""}`} required={link === "required"} />
          )}
          <div className="flex flex-wrap items-center gap-3">
            <button className="btn-primary" disabled={pending}>{report ? "Nộp lại" : "Nộp"}</button>
            <span className={`text-xs ${count >= minChars ? "text-emerald-700" : "text-slate-500"}`}>{count}/{minChars} ký tự tối thiểu</span>
            {state?.error && <span className="text-sm text-red-600">{state.error}</span>}
            {state?.ok && <span className="text-sm text-emerald-700">{state.ok}</span>}
          </div>
        </form>
      )}
    </div>
  );
}

function Msg({ state }: { state: FormState }) {
  if (state?.error) return <p className="text-sm text-red-600">{state.error}</p>;
  if (state?.ok) return <p className="text-sm text-emerald-700">{state.ok}</p>;
  return null;
}

const FIELDS: { name: string; label: string }[] = [
  { name: "dials", label: "Cuộc gọi" },
  { name: "connects", label: "Kết nối" },
  { name: "conversations", label: "Hội thoại ≥3 phút" },
  { name: "nextSteps", label: "Bước tiếp theo đã đặt" },
  { name: "closes", label: "Chốt (L7.1)" },
  { name: "slaLosses", label: "Lead mất vào kho SLA" },
];

export function DialLogForm({ bootcampDay, defaults }: { bootcampDay: number | null; defaults?: Record<string, number | string | null> }) {
  const [state, action, pending] = useActionState(logDials, undefined);
  // After an error, show what the user typed; otherwise what is saved for today.
  const value = (name: string) => state?.values?.[name] ?? defaults?.[name] ?? "";
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="bootcampDay" value={bootcampDay ?? ""} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {FIELDS.map((f) => (
          <div key={f.name}>
            <label className="label" htmlFor={`f-${f.name}`}>{f.label}</label>
            <input className="input" id={`f-${f.name}`} name={f.name} type="number" min={0} defaultValue={String(value(f.name) || 0)} required />
          </div>
        ))}
      </div>
      <div>
        <label className="label" htmlFor="f-note">Ghi chú (không bắt buộc)</label>
        <input className="input" id="f-note" name="note" defaultValue={String(value("note") ?? "")} placeholder="Phản đối gặp nhiều nhất hôm nay…" />
      </div>
      <div className="flex items-center gap-3">
        <button className="btn-primary" disabled={pending}>Lưu nhật ký hôm nay</button>
        <Msg state={state} />
      </div>
    </form>
  );
}

export function SubmitCallsForm() {
  const [state, action, pending] = useActionState(submitCalls, undefined);
  return (
    <form action={action} className="space-y-2">
      <input className="input" name="url1" type="url" placeholder="https://… (cuộc gọi 1)" required />
      <input className="input" name="url2" type="url" placeholder="https://… (cuộc gọi 2)" required />
      <div className="flex items-center gap-3">
        <button className="btn-primary" disabled={pending}>Nộp cho trainer</button>
        <Msg state={state} />
      </div>
    </form>
  );
}

const QUESTIONS = [
  { k: "start1", tag: "Bắt đầu", q: "Điều gì bootcamp chưa làm mà bạn nghĩ nên làm?" },
  { k: "start2", tag: "Bắt đầu", q: "Điều gì bootcamp có thể làm tốt hơn?" },
  { k: "stop", tag: "Dừng", q: "Điều gì nên bỏ khỏi bootcamp vì không hiệu quả hoặc không giúp ích?" },
  { k: "continue1", tag: "Tiếp tục", q: "Điều gì bạn thích và nên giữ cho các khóa sau?" },
  { k: "continue2", tag: "Tiếp tục", q: "Điều gì bạn thích nhưng thấy chưa đủ?" },
];

export function SurveyForm({ answered }: { answered: boolean }) {
  const [state, action, pending] = useActionState(submitSurvey, undefined);
  if (answered && !state) return <p className="text-sm text-emerald-700">Bạn đã gửi khảo sát. Cảm ơn bạn!</p>;
  return (
    <form action={action} className="space-y-4">
      {QUESTIONS.map((x, i) => (
        <div key={x.k}>
          <label className="mb-1 block text-sm font-semibold" htmlFor={x.k}>
            <span className="mr-2 rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-600">{x.tag}</span>
            {i + 1}. {x.q}
          </label>
          <textarea className="input min-h-20" id={x.k} name={x.k} required />
        </div>
      ))}
      <div className="flex items-center gap-3">
        <button className="btn-primary" disabled={pending}>Gửi riêng cho trainer</button>
        <Msg state={state} />
      </div>
    </form>
  );
}
