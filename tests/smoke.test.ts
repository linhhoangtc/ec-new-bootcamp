import { beforeAll, describe, expect, it } from "vitest";

// Hits the running app (npm run dev / npm start). Skips itself when nothing listens on BASE.
const BASE = process.env.E2E_BASE_URL ?? "http://localhost:3000";
let up = false;

beforeAll(async () => {
  try {
    const r = await fetch(`${BASE}/login`, { signal: AbortSignal.timeout(5000) });
    up = r.ok;
  } catch {
    up = false;
  }
});

describe(`Khói (HTTP) trên ${BASE}`, () => {
  it("trang đăng nhập trả 200 và có tên app", async (ctx) => {
    if (!up) return ctx.skip();
    const r = await fetch(`${BASE}/login`);
    expect(r.status).toBe(200);
    expect(await r.text()).toContain("EC New Bootcamp");
  });

  for (const route of ["/hoc-vien", "/trainer", "/lead", "/quan-tri"]) {
    it(`${route} chưa đăng nhập → chuyển về /login`, async (ctx) => {
      if (!up) return ctx.skip();
      const r = await fetch(`${BASE}${route}`, { redirect: "manual" });
      expect([302, 303, 307, 308]).toContain(r.status);
      expect(r.headers.get("location")).toContain("/login");
    });
  }

  it("logo thương hiệu được phục vụ", async (ctx) => {
    if (!up) return ctx.skip();
    const r = await fetch(`${BASE}/brand/logo.svg`);
    expect(r.status).toBe(200);
    expect(r.headers.get("content-type")).toContain("svg");
  });
});
