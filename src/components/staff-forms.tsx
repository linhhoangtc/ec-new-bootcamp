"use client";

import { useActionState } from "react";
import { gradeTest, addNote, reviewReport, type FormState } from "@/app/actions";

export function ReviewReportForm({ hireId, taskId, status }: { hireId: number; taskId: string; status: "submitted" | "approved" | "redo" }) {
  const [state, action, pending] = useActionState(reviewReport, undefined);
  return (
    <form action={action} className="mt-2 space-y-2">
      <input type="hidden" name="hireId" value={hireId} />
      <input type="hidden" name="taskId" value={taskId} />
      <input className="input" name="note" placeholder="Nhận xét (bắt buộc khi yêu cầu làm lại): cần sửa điều gì, cụ thể" />
      <div className="flex flex-wrap items-center gap-2">
        <button className="btn-primary bg-emerald-600 px-3 py-1 hover:bg-emerald-700" name="decision" value="approve" disabled={pending || status === "approved"}>Duyệt</button>
        <button className="btn-ghost px-3 py-1 text-red-700" name="decision" value="redo" disabled={pending}>Yêu cầu làm lại</button>
        {state?.error && <span className="text-sm text-red-600">{state.error}</span>}
        {state?.ok && <span className="text-sm text-emerald-700">{state.ok}</span>}
      </div>
    </form>
  );
}

function Msg({ state }: { state: FormState }) {
  if (state?.error) return <p className="text-sm text-red-600">{state.error}</p>;
  if (state?.ok) return <p className="text-sm text-emerald-700">{state.ok}</p>;
  return null;
}

export function GradeTestForm({ hireId, testId, label }: { hireId: number; testId: string; label: string }) {
  const [state, action, pending] = useActionState(gradeTest, undefined);
  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="hireId" value={hireId} />
      <input type="hidden" name="testId" value={testId} />
      <textarea className="input min-h-16" name="notes" placeholder="Hành vi quan sát được (bắt buộc khi chưa đạt): ví dụ &quot;nói nhanh, không lên giọng khi hỏi&quot;" />
      <div className="flex flex-wrap items-center gap-2">
        <button className="btn-primary bg-emerald-600 hover:bg-emerald-700" name="passed" value="yes" disabled={pending}>{label}: Đạt</button>
        <button className="btn-ghost text-red-700" name="passed" value="no" disabled={pending}>Chưa đạt</button>
        <Msg state={state} />
      </div>
    </form>
  );
}

export function ScorecardForm({ hireId, testId, rows, initial, label }: { hireId: number; testId: string; rows: { id: string; area: string; pass: string; autoFail?: boolean }[]; initial?: Record<string, boolean> | null; label: string }) {
  const [state, action, pending] = useActionState(gradeTest, undefined);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="hireId" value={hireId} />
      <input type="hidden" name="testId" value={testId} />
      <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
        {rows.map((r) => (
          <li key={r.id}>
            <label className="flex cursor-pointer items-start gap-3 p-3">
              <input type="checkbox" name={`row-${r.id}`} defaultChecked={initial?.[r.id] ?? false} className="mt-1 h-4 w-4 accent-emerald-600" />
              <span>
                <span className="block text-sm font-semibold">{r.area}{r.autoFail && <span className="ml-2 rounded bg-red-100 px-1.5 py-0.5 text-[11px] font-semibold text-red-700">trượt ngay nếu vi phạm</span>}</span>
                <span className="block text-sm text-slate-600">{r.pass}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>
      <textarea className="input min-h-16" name="notes" placeholder="Ghi chú cho học viên: hành vi quan sát được (bắt buộc nếu có dòng chưa đạt)" />
      <div className="flex items-center gap-3">
        <button className="btn-primary" disabled={pending}>{label}</button>
        <Msg state={state} />
      </div>
      <p className="text-xs text-slate-500">Đạt khi tất cả {rows.length} dòng được tích. Mỗi dòng là một hành vi quan sát được, để mọi trainer chấm giống nhau.</p>
    </form>
  );
}

export function NoteForm({ hireId }: { hireId: number }) {
  const [state, action, pending] = useActionState(addNote, undefined);
  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="hireId" value={hireId} />
      <textarea className="input min-h-16" name="body" placeholder="Một điều học viên cần luyện tiếp (cụ thể, quan sát được)…" required />
      <div className="flex items-center gap-3">
        <button className="btn-ghost" disabled={pending}>Gửi ghi chú</button>
        <Msg state={state} />
      </div>
    </form>
  );
}
