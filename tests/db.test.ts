import { beforeAll, describe, expect, it } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import bcrypt from "bcryptjs";

// Boots the real embedded Postgres (PGlite), applies the DDL, runs the demo seed,
// then checks what every view would compute for the four demo hires.
const PASSWORD = "test-only-password";
type Progress = typeof import("@/lib/progress");
type DbMod = typeof import("@/lib/db");
let progress: Progress;
let dbm: DbMod;
let byEmail: Map<string, Awaited<ReturnType<Progress["hiresInCohorts"]>>[number]>;

beforeAll(async () => {
  process.env.PGLITE_DIR = mkdtempSync(path.join(tmpdir(), "ecnew-test-"));
  process.env.SEED_PASSWORD = PASSWORD;
  delete process.env.DATABASE_URL;
  delete process.env.SEED_DEMO;
  progress = await import("@/lib/progress");
  dbm = await import("@/lib/db");
  const hires = await progress.hiresInCohorts();
  byEmail = new Map(hires.map((h) => [h.user.email, h]));
});

describe("Cơ sở dữ liệu nhúng + dữ liệu demo (PGlite)", () => {
  it("tạo bảng và seed: 2 khóa, 6 tài khoản (trainer, lead, 4 học viên)", async () => {
    const db = await dbm.getDb();
    const users = await db.select().from(dbm.schema.users);
    const cohorts = await db.select().from(dbm.schema.cohorts);
    expect(cohorts).toHaveLength(2);
    expect(users).toHaveLength(6);
    expect(users.filter((u) => u.role === "hire")).toHaveLength(4);
    expect(users.map((u) => u.email).sort()).toEqual(["an@ecnew.test", "binh@ecnew.test", "chau@ecnew.test", "dung@ecnew.test", "lead@ecnew.test", "trainer@ecnew.test"]);
  });

  it("mật khẩu được băm bcrypt: đúng thì khớp, sai thì không", async () => {
    const db = await dbm.getDb();
    const [u] = await db.select().from(dbm.schema.users);
    expect(u.passwordHash).not.toContain(PASSWORD);
    expect(await bcrypt.compare(PASSWORD, u.passwordHash)).toBe(true);
    expect(await bcrypt.compare("wrong", u.passwordHash)).toBe(false);
  });

  it("gọi getDb lần hai không seed lại", async () => {
    await dbm.getDb();
    const users = await (await dbm.getDb()).select().from(dbm.schema.users);
    expect(users).toHaveLength(6);
  });

  it("An: đúng tiến độ ngày 3/5, 2 bài nộp chờ trainer, quiz tính lần cao nhất (92%)", () => {
    const an = byEmail.get("an@ecnew.test")!;
    const p = progress.computeProgress(an);
    expect(p.status).toBe("on_track");
    expect(p.unlockedDay).toBe(3);
    expect(p.activeDay).toBe(3);
    expect(progress.pendingReviews(an)).toBe(2);
    expect(progress.quizBest(an, "day1")!.percent).toBe(92);
    expect(p.readsToday).toBe(12);
  });

  it("Bình: bị chặn ở role-play test #1, có bài bị trả lại, bảng sẵn sàng báo trượt Mở đầu và CRM", () => {
    const binh = byEmail.get("binh@ecnew.test")!;
    const p = progress.computeProgress(binh);
    expect(p.status).toBe("blocked");
    expect(p.blockedBy?.testId).toBe("rp1");
    expect(p.blockedBy?.notes).toContain("2 khung giờ");
    expect([...binh.reports.values()].filter((r) => r.status === "redo").map((r) => r.taskId)).toEqual(["d2-learn"]);
    const r = Object.fromEntries(progress.computeReadiness(binh).map((x) => [x.id, x.tested]));
    expect(r.intro).toBe("fail");
    expect(r.crm).toBe("fail");
    expect(r.discovery).toBe("pass");
  });

  it("Châu: xong ngày 0–2, đúng tiến độ, chưa đọc kịch bản hôm nay", () => {
    const chau = byEmail.get("chau@ecnew.test")!;
    const p = progress.computeProgress(chau);
    expect(p.status).toBe("on_track");
    expect(p.unlockedDay).toBe(3);
    expect(p.readsToday).toBe(0);
  });

  it("Dung: đã tốt nghiệp khóa trước, qua Cổng 1 (5/7 ngày đạt), có khảo sát ngày 6", () => {
    const dung = byEmail.get("dung@ecnew.test")!;
    const p = progress.computeProgress(dung);
    expect(p.status).toBe("graduated");
    expect(p.completedTasks).toBe(p.totalTasks);
    expect(p.ramp?.gate1QualifyingDays).toBe(5);
    expect(p.ramp?.gate1Passed).toBe(true);
    expect(p.ramp?.gate2Passed).toBe(false);
    expect(dung.survey).not.toBeNull();
    expect(dung.tests.get("grad")?.passed).toBe(true);
  });
});
