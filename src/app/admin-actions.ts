"use server";

import { revalidatePath } from "next/cache";
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { and, eq, ne } from "drizzle-orm";
import { z } from "zod";
import { assertRole } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import type { FormState } from "./actions";

export type AdminState = (FormState & { tempPassword?: string; forEmail?: string }) | undefined;

function tempPassword(): string {
  // 12 characters, no look-alikes, shown once to the sales lead.
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
  return Array.from(randomBytes(12), (b) => alphabet[b % alphabet.length]).join("");
}

const Cohort = z.object({
  name: z.string().trim().min(2).max(100),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export async function createCohort(_: AdminState, form: FormData): Promise<AdminState> {
  await assertRole("lead");
  const parsed = Cohort.safeParse({ name: form.get("name"), startDate: form.get("startDate") });
  if (!parsed.success) return { error: "Nhập tên khóa và ngày bắt đầu (ngày 0)." };
  const db = await getDb();
  await db.insert(schema.cohorts).values(parsed.data);
  revalidatePath("/quan-tri");
  return { ok: `Đã tạo khóa “${parsed.data.name}”.` };
}

const NewUser = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().email(),
  role: z.enum(["hire", "trainer", "lead"]),
  cohortId: z.coerce.number().int().optional(),
});

export async function createUser(_: AdminState, form: FormData): Promise<AdminState> {
  await assertRole("lead");
  const raw = Object.fromEntries([...form.entries()].map(([k, v]) => [k, String(v)]));
  const parsed = NewUser.safeParse({ ...raw, cohortId: raw.cohortId || undefined });
  if (!parsed.success) return { error: "Kiểm tra lại họ tên, email và vai trò.", values: raw };
  const v = parsed.data;
  if (v.role === "hire" && !v.cohortId) return { error: "Học viên cần thuộc một khóa.", values: raw };
  const db = await getDb();
  const [dupe] = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.email, v.email));
  if (dupe) return { error: "Email này đã có tài khoản.", values: raw };
  const pw = tempPassword();
  await db.insert(schema.users).values({
    name: v.name,
    email: v.email,
    role: v.role,
    cohortId: v.role === "hire" ? v.cohortId! : null,
    passwordHash: await bcrypt.hash(pw, 10),
  });
  revalidatePath("/quan-tri");
  return { ok: `Đã tạo tài khoản cho ${v.name}.`, tempPassword: pw, forEmail: v.email };
}

export async function resetPassword(_: AdminState, form: FormData): Promise<AdminState> {
  const lead = await assertRole("lead");
  const userId = Number(form.get("userId"));
  if (userId === lead.id) return { error: "Đổi mật khẩu của chính bạn ở trang Tài khoản." };
  const db = await getDb();
  const [user] = await db.select().from(schema.users).where(eq(schema.users.id, userId));
  if (!user) return { error: "Không tìm thấy tài khoản." };
  const pw = tempPassword();
  await db.update(schema.users).set({ passwordHash: await bcrypt.hash(pw, 10) }).where(eq(schema.users.id, userId));
  await db.delete(schema.sessions).where(eq(schema.sessions.userId, userId)); // sign them out everywhere
  return { ok: `Đã đặt lại mật khẩu cho ${user.name}.`, tempPassword: pw, forEmail: user.email };
}

export async function moveToCohort(_: AdminState, form: FormData): Promise<AdminState> {
  await assertRole("lead");
  const userId = Number(form.get("userId"));
  const cohortId = Number(form.get("cohortId"));
  const db = await getDb();
  await db.update(schema.users).set({ cohortId }).where(and(eq(schema.users.id, userId), eq(schema.users.role, "hire")));
  revalidatePath("/quan-tri");
  return { ok: "Đã chuyển khóa." };
}

export async function changeOwnPassword(_: AdminState, form: FormData): Promise<AdminState> {
  const user = await assertRole("hire", "trainer", "lead");
  const current = String(form.get("current") ?? "");
  const next = String(form.get("next") ?? "");
  if (next.length < 8) return { error: "Mật khẩu mới cần ít nhất 8 ký tự." };
  if (next !== String(form.get("confirm") ?? "")) return { error: "Hai lần nhập mật khẩu mới không khớp." };
  const db = await getDb();
  const [row] = await db.select().from(schema.users).where(eq(schema.users.id, user.id));
  if (!row || !(await bcrypt.compare(current, row.passwordHash))) return { error: "Mật khẩu hiện tại không đúng." };
  await db.update(schema.users).set({ passwordHash: await bcrypt.hash(next, 10) }).where(eq(schema.users.id, user.id));
  // Keep this session, end the others.
  const sessions = await db.select().from(schema.sessions).where(eq(schema.sessions.userId, user.id));
  if (sessions.length > 1) {
    const { cookies } = await import("next/headers");
    const mine = (await cookies()).get("ecnew_session")?.value ?? "";
    await db.delete(schema.sessions).where(and(eq(schema.sessions.userId, user.id), ne(schema.sessions.token, mine)));
  }
  return { ok: "Đã đổi mật khẩu." };
}
