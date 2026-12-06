import { generateText, Output } from "ai";
import { z } from "zod";
import { assertRole } from "@/lib/auth";
import { model, aiConfigured } from "@/lib/ai";
import { getDb, schema } from "@/lib/db";
import { SCRIPT, SECTION_LABEL, type Section } from "@/lib/curriculum";
import type { Transcript } from "@/lib/db/schema";

const Feedback = z.object({
  score: z.number().int().min(0).max(10).describe("Điểm tổng 0–10 cho phần đang luyện"),
  rows: z
    .array(z.object({ area: z.string(), pass: z.boolean(), comment: z.string().describe("Một câu, dẫn chứng lời EC nói") }))
    .describe("Chấm từng tiêu chí liên quan đến phần đang luyện"),
  oneFix: z.string().describe("Đúng MỘT điều quan trọng nhất cần sửa ở lần sau, cụ thể, quan sát được"),
  strength: z.string().describe("Một điều EC làm tốt, cụ thể"),
});

export async function POST(req: Request) {
  const user = await assertRole("hire");
  if (!aiConfigured()) return Response.json({ error: "AI chưa được cấu hình." }, { status: 503 });

  const { transcript, persona, difficulty, section }: { transcript: Transcript; persona: string; difficulty: string; section: Section } =
    await req.json();
  if (!Array.isArray(transcript) || transcript.filter((t) => t.role === "ec").length < 2)
    return Response.json({ error: "Cần ít nhất 2 lượt nói của EC để chấm." }, { status: 400 });

  const scriptText = SCRIPT.map((s) => `## ${SECTION_LABEL[s.section]}\n${s.steps.map((x) => `- ${x}`).join("\n")}`).join("\n\n");
  const { output } = await generateText({
    model: model(),
    output: Output.object({ schema: Feedback }),
    system: `Bạn là trainer bán hàng của TeenCare, chấm một cuộc role-play của EC New theo kịch bản và phiếu chấm bootcamp. Viết tiếng Việt, ngắn, cụ thể, dựa trên hành vi quan sát được (không nhận xét chung chung như "hơi gượng").
Kịch bản chuẩn:
${scriptText}

Tiêu chí (chỉ chấm những tiêu chí liên quan đến phần "${SECTION_LABEL[section] ?? section}"): Mở đầu (tên, TeenCare, lý do, chương trình cuộc gọi, <45 giây); Khám phá (hiện tại vs mục tiêu có số liệu, hỏi "vì sao"/"kể thêm" ≥3 lần); Tóm tắt & xác nhận; Giới thiệu (vấn đề → giải pháp → người thực hiện, <3 phút); Chốt (nói giá, hỏi chốt, không nói thêm); Vòng lặp & AAA (đồng ý, liên kết, hỏi lại); Bước tiếp theo có giờ cụ thể; Tuân thủ kịch bản.
7 điểm trở lên nghĩa là đủ tốt để làm với phụ huynh thật.`,
    prompt: `Phụ huynh: ${persona}, mức độ ${difficulty}.\nBản ghi:\n${transcript.map((t) => `${t.role === "ec" ? "EC" : "Phụ huynh"}: ${t.text}`).join("\n")}`,
  });

  const db = await getDb();
  const [row] = await db
    .insert(schema.practiceSessions)
    .values({ hireId: user.id, persona, section, difficulty, transcript, score: output.score, feedback: output })
    .returning();
  return Response.json({ id: row.id, ...output });
}
