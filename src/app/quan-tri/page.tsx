import { asc } from "drizzle-orm";
import { requireRole } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { Header, STAFF_LINKS } from "@/components/header";
import { CohortForm, UserForm, ResetPasswordForm, MoveCohortForm } from "@/components/admin-forms";
import { formatVN, dayKey, daysBetween } from "@/lib/time";

const ROLE = { hire: "EC New", trainer: "Trainer", lead: "Sales lead" } as const;

export default async function AdminPage() {
  const user = await requireRole("lead");
  const db = await getDb();
  const [cohorts, users] = await Promise.all([
    db.select().from(schema.cohorts).orderBy(asc(schema.cohorts.startDate)),
    db.select().from(schema.users).orderBy(asc(schema.users.role), asc(schema.users.name)),
  ]);
  const today = dayKey();
  const cohortList = cohorts.map((c) => ({ id: c.id, name: c.name }));

  return (
    <>
      <Header user={user} links={STAFF_LINKS} />
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        <h1 className="text-2xl font-bold">Quản trị</h1>
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="card">
            <h2 className="text-lg font-bold">Tạo khóa mới</h2>
            <p className="mb-3 text-sm text-slate-500">Ngày 0 là ngày chuẩn bị; ngày 1 bắt đầu hôm sau. Các ngày mở theo lịch này.</p>
            <CohortForm />
          </section>
          <section className="card">
            <h2 className="text-lg font-bold">Thêm người</h2>
            <p className="mb-3 text-sm text-slate-500">Hệ thống tạo mật khẩu tạm, chỉ hiện một lần.</p>
            <UserForm cohorts={cohortList} />
          </section>
        </div>

        <section className="card overflow-x-auto">
          <h2 className="text-lg font-bold">Các khóa</h2>
          <table className="mt-3 w-full text-sm">
            <thead className="text-left text-xs uppercase text-slate-500">
              <tr><th className="py-1">Khóa</th><th>Ngày 0</th><th>Đang ở ngày</th><th>Học viên</th></tr>
            </thead>
            <tbody>
              {cohorts.map((c) => (
                <tr key={c.id} className="border-t border-slate-100">
                  <td className="py-2 font-semibold">{c.name}</td>
                  <td>{formatVN(c.startDate)}</td>
                  <td>{daysBetween(c.startDate, today) < 0 ? "Chưa bắt đầu" : daysBetween(c.startDate, today)}</td>
                  <td>{users.filter((u) => u.cohortId === c.id).length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="card overflow-x-auto">
          <h2 className="text-lg font-bold">Tài khoản</h2>
          <table className="mt-3 w-full min-w-[720px] text-sm">
            <thead className="text-left text-xs uppercase text-slate-500">
              <tr><th className="py-1">Họ tên</th><th>Email</th><th>Vai trò</th><th>Khóa</th><th></th></tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-t border-slate-100 align-top">
                  <td className="py-2 font-semibold">{u.name}</td>
                  <td>{u.email}</td>
                  <td>{ROLE[u.role]}</td>
                  <td>{u.role === "hire" ? <MoveCohortForm userId={u.id} cohortId={u.cohortId} cohorts={cohortList} /> : "–"}</td>
                  <td>{u.id !== user.id && <ResetPasswordForm userId={u.id} />}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </main>
    </>
  );
}
