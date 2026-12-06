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
          {/* eslint-disable-next-line @next/next/no-img-element -- brand asset served as-is */}
          <img src="/brand/fullmascot-89.webp" alt="" className="mx-auto mb-3 h-20 w-20 object-contain" />
          {/* eslint-disable-next-line @next/next/no-img-element -- brand asset served as-is */}
          <img src="/brand/logo.svg" alt="TeenCare" className="mx-auto h-[26px] w-auto" />
          <h1 className="mt-4 text-2xl font-semibold">EC New Bootcamp</h1>
          <p className="mt-1 text-sm">5 ngày để sẵn sàng gọi lead mới</p>
        </div>
        <div className="card">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
