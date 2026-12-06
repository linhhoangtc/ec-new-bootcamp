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
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
        <Link href="/" className="flex shrink-0 items-center gap-3">
          {/* Brand rule: the logo is the original file, never redrawn; 152:26 ratio, dark text beside it */}
          {/* eslint-disable-next-line @next/next/no-img-element -- brand asset served as-is */}
          <img src="/brand/logo.svg" alt="TeenCare" className="h-[26px] w-auto" />
          <span className="hidden border-l border-slate-200 pl-3 whitespace-nowrap text-sm font-semibold text-brand-ink lg:inline">EC New Bootcamp</span>
        </Link>
        <nav className="flex min-w-0 gap-1 overflow-x-auto text-sm">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="whitespace-nowrap rounded-md px-3 py-1.5 font-medium text-slate-600 hover:bg-slate-100">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-2 text-sm">
          {user.role === "lead" && <Link href="/quan-tri" className="whitespace-nowrap rounded-md px-3 py-1.5 font-medium text-slate-600 hover:bg-slate-100">Quản trị</Link>}
          <Link href="/tai-khoan" className="whitespace-nowrap rounded-md px-3 py-1.5 font-medium text-slate-600 hover:bg-slate-100">Tài khoản</Link>
          <span className="hidden text-right md:block">
            <span className="block whitespace-nowrap font-semibold leading-tight">{user.name}</span>
            <span className="text-xs text-slate-500">{ROLE_LABEL[user.role]}</span>
          </span>
          <form action={logoutAction}>
            <button className="btn-ghost whitespace-nowrap px-3 py-1.5">Đăng xuất</button>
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
