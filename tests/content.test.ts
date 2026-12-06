import { describe, expect, it } from "vitest";
import { readFile } from "node:fs/promises";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { LESSON_KEYS, readLesson, type LessonKey } from "@/lib/lessons";
import { ILLUSTRATIONS } from "@/components/illustrations";
import { ALL_TASKS, SCRIPT, SCRIPT_SOURCE } from "@/lib/curriculum";
import { PERSONAS, DIFFICULTY } from "@/lib/personas";
import { slugify } from "@/lib/slug";

const MARKER = /\{\{illustration:([a-z0-9-]+)\}\}/g;

describe("Giáo án (content/lessons)", () => {
  for (const key of LESSON_KEYS) {
    it(`bài ${key}: có nội dung; bản học viên ẩn phần trainer và đáp án`, async () => {
      const staff = await readLesson(key, "staff");
      const hire = await readLesson(key, "hire");
      expect(staff).not.toBeNull();
      expect(hire).not.toBeNull();
      expect(staff!.length).toBeGreaterThan(1500);
      expect(hire!.length).toBeLessThanOrEqual(staff!.length);
      expect(hire!).not.toMatch(/^##\s+Trainer chuẩn bị/m);
      expect(hire!).not.toMatch(/^##\s+Câu hỏi kiểm tra/m);
      if (/^##\s+(Trainer chuẩn bị|Câu hỏi kiểm tra)/m.test(staff!)) expect(hire!.length).toBeLessThan(staff!.length);
    });
  }

  it("mọi link việc → bài học trỏ tới một tiêu đề có thật trong giáo án ngày đó", async () => {
    for (const t of ALL_TASKS.filter((t) => t.lessonAnchor)) {
      const md = (await readLesson(String(t.day) as LessonKey, "hire"))!;
      const headings = md.split("\n").filter((l) => /^#{2,4}\s/.test(l)).map((l) => slugify(l.replace(/^#+\s*/, "")));
      expect(headings, `${t.id} → "${t.lessonAnchor}"`).toContain(slugify(t.lessonAnchor!));
    }
  });
});

describe("Hình minh họa (src/components/illustrations)", () => {
  it("có 9 hình, mỗi hình render ra SVG có nhãn trợ năng", () => {
    expect(Object.keys(ILLUSTRATIONS)).toHaveLength(9);
    for (const [id, { title, Component }] of Object.entries(ILLUSTRATIONS)) {
      expect(title, id).toBeTruthy();
      const html = renderToStaticMarkup(createElement(Component));
      expect(html, id).toContain("<svg");
      expect(html, id).toContain('role="img"');
      expect(html, id).toMatch(/aria-label="[^"]+"/);
    }
  });

  it("mọi marker trong giáo án trỏ tới hình có thật, và hình nào cũng được dùng", async () => {
    const used = new Set<string>();
    for (const key of LESSON_KEYS) {
      const md = await readFile(`content/lessons/${key === "graduation" ? "graduation" : `day${key}`}.md`, "utf8");
      for (const m of md.matchAll(MARKER)) {
        expect(ILLUSTRATIONS, `${key}: ${m[1]}`).toHaveProperty(m[1]);
        used.add(m[1]);
      }
    }
    expect([...used].sort()).toEqual(Object.keys(ILLUSTRATIONS).sort());
  });

  it("chỉ dùng bảng màu TeenCare (amber, cream, xám, xanh/đỏ trạng thái)", async () => {
    const allowed = new Set(["#ffac08", "#ffc75a", "#ffbd39", "#fffaef", "#ffe5b2", "#fff9ef", "#ffffff", "#fff", "#e5e7eb", "#181818", "#52525b", "#15803d", "#b91c1c", "#ffd98a"]);
    const { readdir } = await import("node:fs/promises");
    for (const f of await readdir("src/components/illustrations")) {
      const src = await readFile(`src/components/illustrations/${f}`, "utf8");
      for (const hex of src.matchAll(/#[0-9a-fA-F]{3,6}\b/g)) expect(allowed, `${f}: ${hex[0]}`).toContain(hex[0].toLowerCase());
    }
  });
});

describe("Kịch bản, persona, slug", () => {
  it("kịch bản có từng phần với câu thoại, kèm link nguồn", () => {
    expect(SCRIPT.length).toBeGreaterThanOrEqual(5);
    for (const s of SCRIPT) expect(s.steps.length, s.section).toBeGreaterThan(0);
    expect(SCRIPT_SOURCE).toMatch(/^https:\/\/docs\.google\.com\//);
  });

  it("có ≥3 phụ huynh AI với id duy nhất và 2 mức khó", () => {
    expect(PERSONAS.length).toBeGreaterThanOrEqual(3);
    expect(new Set(PERSONAS.map((p) => p.id)).size).toBe(PERSONAS.length);
    expect(Object.keys(DIFFICULTY)).toEqual(expect.arrayContaining(["easy", "hard"]));
  });

  it("slugify bỏ dấu tiếng Việt, đổi đ→d, chỉ giữ a-z0-9 và gạch nối", () => {
    expect(slugify("Mở đầu & phản đối sớm")).toBe("mo-dau-phan-doi-som");
    expect(slugify("1.6. CRM và luật SLA (14:00)")).toBe("1-6-crm-va-luat-sla-14-00");
    expect(slugify("Đặt lịch có giờ cụ thể")).toBe("dat-lich-co-gio-cu-the");
    expect(slugify("  --x--  ")).toBe("x");
  });
});
