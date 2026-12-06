"use client";

import { useActionState } from "react";
import { createCohort, createUser, resetPassword, moveToCohort, changeOwnPassword, type AdminState } from "@/app/admin-actions";

function Result({ state }: { state: AdminState }) {
  if (!state) return null;
  return (
    <div className="space-y-2">
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state.ok && <p className="text-sm text-emerald-700">{state.ok}</p>}
      {state.tempPassword && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm">
          <p>
            Mật khẩu tạm cho <b>{state.forEmail}</b>: <code className="rounded bg-white px-1.5 py-0.5 text-base font-semibold">{state.tempPassword}</code>
          </p>
          <p className="mt-1 text-slate-600">Chỉ hiện một lần. Gửi riêng cho người này, và nhắc họ đổi mật khẩu ở trang Tài khoản sau khi đăng nhập.</p>
        </div>
      )}
    </div>
  );
}

export function CohortForm() {
  const [state, action, pending] = useActionState(createCohort, undefined);
  return (
    <form action={action} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="c-name">Tên khóa</label>
          <input className="input" id="c-name" name="name" placeholder="Khóa EC New #4" required />
        </div>
        <div>
          <label className="label" htmlFor="c-start">Ngày 0 (trước ngày 1)</label>
          <input className="input" id="c-start" name="startDate" type="date" required />
        </div>
      </div>
      <button className="btn-primary" disabled={pending}>Tạo khóa</button>
      <Result state={state} />
    </form>
  );
}

export function UserForm({ cohorts }: { cohorts: { id: number; name: string }[] }) {
  const [state, action, pending] = useActionState(createUser, undefined);
  const v = state?.values ?? {};
  return (
    <form action={action} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="u-name">Họ tên</label>
          <input className="input" id="u-name" name="name" defaultValue={v.name} required />
        </div>
        <div>
          <label className="label" htmlFor="u-email">Email</label>
          <input className="input" id="u-email" name="email" type="email" defaultValue={v.email} required />
        </div>
        <div>
          <label className="label" htmlFor="u-role">Vai trò</label>
          <select className="input" id="u-role" name="role" defaultValue={v.role ?? "hire"}>
            <option value="hire">EC New (học viên)</option>
            <option value="trainer">Trainer</option>
            <option value="lead">Sales lead</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="u-cohort">Khóa (với học viên)</label>
          <select className="input" id="u-cohort" name="cohortId" defaultValue={v.cohortId ?? String(cohorts[0]?.id ?? "")}>
            <option value="">—</option>
            {cohorts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
      </div>
      <button className="btn-primary" disabled={pending}>Tạo tài khoản</button>
      <Result state={state} />
    </form>
  );
}

export function ResetPasswordForm({ userId }: { userId: number }) {
  const [state, action, pending] = useActionState(resetPassword, undefined);
  return (
    <form action={action} className="space-y-1">
      <input type="hidden" name="userId" value={userId} />
      <button className="btn-ghost px-2 py-1 text-xs" disabled={pending}>Đặt lại mật khẩu</button>
      <Result state={state} />
    </form>
  );
}

export function MoveCohortForm({ userId, cohortId, cohorts }: { userId: number; cohortId: number | null; cohorts: { id: number; name: string }[] }) {
  const [state, action, pending] = useActionState(moveToCohort, undefined);
  return (
    <form action={action} className="flex items-center gap-1">
      <input type="hidden" name="userId" value={userId} />
      <select className="input py-1 text-xs" name="cohortId" defaultValue={cohortId ?? ""} aria-label="Khóa">
        {cohorts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
      <button className="btn-ghost px-2 py-1 text-xs" disabled={pending}>Chuyển</button>
      {state?.ok && <span className="text-xs text-emerald-700">✓</span>}
    </form>
  );
}

export function ChangePasswordForm() {
  const [state, action, pending] = useActionState(changeOwnPassword, undefined);
  return (
    <form action={action} className="max-w-sm space-y-3">
      <div>
        <label className="label" htmlFor="pw-current">Mật khẩu hiện tại</label>
        <input className="input" id="pw-current" name="current" type="password" autoComplete="current-password" required />
      </div>
      <div>
        <label className="label" htmlFor="pw-next">Mật khẩu mới (ít nhất 8 ký tự)</label>
        <input className="input" id="pw-next" name="next" type="password" autoComplete="new-password" minLength={8} required />
      </div>
      <div>
        <label className="label" htmlFor="pw-confirm">Nhập lại mật khẩu mới</label>
        <input className="input" id="pw-confirm" name="confirm" type="password" autoComplete="new-password" minLength={8} required />
      </div>
      <button className="btn-primary" disabled={pending}>Đổi mật khẩu</button>
      <Result state={state} />
    </form>
  );
}
