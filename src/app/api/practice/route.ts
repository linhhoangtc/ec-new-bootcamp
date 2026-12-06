import { streamText, convertToModelMessages, createUIMessageStreamResponse, toUIMessageStream, type UIMessage } from "ai";
import { assertRole } from "@/lib/auth";
import { model, aiConfigured } from "@/lib/ai";
import { PERSONAS, DIFFICULTY, type Difficulty } from "@/lib/personas";
import { SECTION_LABEL, type Section } from "@/lib/curriculum";

export async function POST(req: Request) {
  await assertRole("hire", "trainer");
  if (!aiConfigured()) return new Response("AI chưa được cấu hình (AI_GATEWAY_API_KEY).", { status: 503 });

  const { messages, persona, difficulty, section }: { messages: UIMessage[]; persona: string; difficulty: Difficulty; section: Section } =
    await req.json();
  const p = PERSONAS.find((x) => x.id === persona) ?? PERSONAS[0];

  const system = `Bạn đóng vai ${p.name}, một phụ huynh Việt Nam đang nghe điện thoại từ một EC (tư vấn viên) của TeenCare, công ty mentoring cho học sinh tuổi teen.
Hoàn cảnh: ${p.background}
Những câu phản đối bạn hay nói: ${p.objections.join("; ")}.
Mức độ: ${DIFFICULTY[difficulty]}
EC đang luyện phần: ${SECTION_LABEL[section] ?? section}.

Quy tắc:
- Luôn nhập vai phụ huynh, nói tiếng Việt tự nhiên như trên điện thoại: câu ngắn, 1–3 câu mỗi lượt.
- Không bao giờ nói mình là AI, không chấm điểm, không gợi ý cho EC.
- Chỉ tiết lộ thông tin khi EC hỏi đúng; nếu EC hỏi sâu ("vì sao", "kể thêm", "ví dụ") thì chia sẻ chi tiết và cảm xúc thật hơn.
- Nếu EC nói dài, đọc thuộc lòng một cách máy móc hoặc ép mua, hãy tỏ ra mất kiên nhẫn.
- Chỉ đồng ý bước tiếp theo khi EC đã hiểu đúng vấn đề của con và đưa ra lịch cụ thể.`;

  const result = streamText({ model: model(), system, messages: await convertToModelMessages(messages) });
  return createUIMessageStreamResponse({ stream: toUIMessageStream({ stream: result.stream }) });
}
