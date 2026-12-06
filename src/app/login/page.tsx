import { redirect } from "next/navigation";
import { getCurrentUser, homeFor } from "@/lib/auth";
import { LoginForm } from "./login-form";

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) redirect(homeFor(user.role));
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-gradient text-xl font-bold text-brand-ink shadow-md">EC</div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-700">TeenCare</p>
          <h1 className="mt-1 text-2xl font-bold">EC New Bootcamp</h1>
          <p className="mt-1 text-sm text-slate-500">5 ngày để sẵn sàng gọi lead mới</p>
        </div>
        <div className="card">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
