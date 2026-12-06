import { requireRole } from "@/lib/auth";
import { Header, HIRE_LINKS, STAFF_LINKS } from "@/components/header";
import { ChangePasswordForm } from "@/components/admin-forms";

export default async function AccountPage() {
  const user = await requireRole("hire", "trainer", "lead");
  return (
    <>
      <Header user={user} links={user.role === "hire" ? HIRE_LINKS : STAFF_LINKS} />
      <main className="mx-auto max-w-2xl px-4 py-6">
        <div className="card">
          <h1 className="text-xl font-bold">Tài khoản</h1>
          <p className="mt-1 text-sm text-slate-600">{user.name} · {user.email}</p>
          <h2 className="mt-5 font-semibold">Đổi mật khẩu</h2>
          <div className="mt-3"><ChangePasswordForm /></div>
        </div>
      </main>
    </>
  );
}
