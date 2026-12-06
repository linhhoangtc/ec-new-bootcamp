import Link from "next/link";
import { logoutAction } from "@/app/actions";
import type { CurrentUser } from "@/lib/auth";

const ROLE_LABEL = { hire: "EC New", trainer: "Trainer", lead: "Sales lead" } as const;

export const HIRE_LINKS = [
  { href: "/hoc-vien", label: "Hôm nay" },
  { href: "/hoc-vien/luyen-tap", label: "Luyện với phụ huynh AI" },
  { href: "/hoc-vien/khao-sat", label: "Khảo sát ngày 6" },
];
export const STAFF_LINKS = [
  { href: "/trainer", label: "Học viên" },
  { href: "/trainer/giao-an/1", label: "Giáo án" },
  { href: "/lead", label: "Dashboard" },
];

export function Header({ user, links = [] }: { user: CurrentUser; links?: { href: string; label: string }[] }) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-bold">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-gradient text-xs font-bold text-brand-ink">EC</span>
          <span className="hidden sm:inline">EC New Bootcamp</span>
        </Link>
        <nav className="flex gap-1 text-sm">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="rounded-md px-3 py-1.5 font-medium text-slate-600 hover:bg-slate-100">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3 text-sm">
          {user.role === "lead" && <Link href="/quan-tri" className="rounded-md px-3 py-1.5 font-medium text-slate-600 hover:bg-slate-100">Quản trị</Link>}
          <Link href="/tai-khoan" className="rounded-md px-3 py-1.5 font-medium text-slate-600 hover:bg-slate-100">Tài khoản</Link>
          <span className="hidden text-right sm:block">
            <span className="block font-semibold leading-tight">{user.name}</span>
            <span className="text-xs text-slate-500">{ROLE_LABEL[user.role]}</span>
          </span>
          <form action={logoutAction}>
            <button className="btn-ghost px-3 py-1.5">Đăng xuất</button>
          </form>
        </div>
      </div>
    </header>
  );
}

export function StatusBadge({ status, label }: { status: string; label: string }) {
  const color =
    status === "graduated"
      ? "bg-emerald-100 text-emerald-800"
      : status === "on_track"
        ? "bg-brand-100 text-brand-700"
        : status === "blocked"
          ? "bg-red-100 text-red-700"
          : status === "behind"
            ? "bg-amber-100 text-amber-800"
            : "bg-slate-100 text-slate-600";
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${color}`}>{label}</span>;
}
