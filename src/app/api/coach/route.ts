import { streamText, convertToModelMessages, createUIMessageStreamResponse, toUIMessageStream, type UIMessage } from "ai";
import { assertRole } from "@/lib/auth";
import { model, aiConfigured } from "@/lib/ai";
import { loadHire, computeProgress, taskComplete, STATUS_LABEL } from "@/lib/progress";
import { coachFor, COACH_NAME } from "@/lib/coach";
import { DAYS, SCRIPT, SECTION_LABEL, TESTS, BOOTCAMP_DAYS } from "@/lib/curriculum";

export async function POST(req: Request) {
  const user = await assertRole("hire");
  if (!aiConfigured()) return new Response("AI chưa được cấu hình (AI_GATEWAY_API_KEY).", { status: 503 });
  const { messages }: { messages: UIMessage[] } = await req.json();

  const data = (await loadHire(user.id))!;
  const p = computeProgress(data);
  const c = coachFor(data, p);
  const day = DAYS.find((d) => d.day === Math.min(p.activeDay, BOOTCAMP_DAYS))!;
  const todo = day.tasks.map((t) => `- [${taskComplete(data, t, day.day) ? "x" : " "}] ${t.title}`).join("\n");
  const lastFeedback = data.practice.slice(0, 3).map((s) => `- ${SECTION_LABEL[s.section as keyof typeof SECTION_LABEL] ?? s.section}: ${s.score}/10, cần sửa: ${s.feedback.oneFix}`).join("\n");
  const trainerNotes = [...data.tests.values()].map((t) => `- ${TESTS[t.testId as keyof typeof TESTS]?.title ?? t.testId}: ${t.passed ? "đạt" : "chưa đạt"}. ${t.notes ?? ""}`).join("\n");

  const system = `Bạn là ${COACH_NAME}, coach đồng hành của EC New tên ${user.name} trong bootcamp 5 ngày của TeenCare. Giọng ấm áp, thẳng thắn, ngắn gọn (tối đa 5 câu), tiếng Việt, xưng "mình", gọi "bạn".
Nhiệm vụ: giúp bạn ấy hoàn thành đúng việc tiếp theo và tốt nghiệp. Luôn kết thúc bằng một hành động cụ thể bạn ấy làm ngay.
Không bao giờ hứa hẹn thay trainer, không đổi tiêu chuẩn (25 lần đọc/ngày, thuộc lòng kịch bản, đạt test mới mở ngày sau). Khuyến khích không sửa kịch bản trước khi thuộc.
Nếu bạn ấy nản: thừa nhận, nhắc rằng ai trong team cũng từng qua, rồi chia việc thành bước nhỏ.

Tình hình hiện tại:
- Trạng thái: ${STATUS_LABEL[p.status]}; ngày lịch ${p.calendarDay}, đang làm ngày ${day.day} (${day.title}); ngày ${p.windowDay}/60 của cửa sổ hiệu suất.
- Việc tiếp theo: ${c.nextAction ? `${c.nextAction.title} — ${c.nextAction.why}` : "không có"}
- Việc hôm nay:\n${todo}
- Phản hồi luyện tập gần nhất:\n${lastFeedback || "- chưa có"}
- Ghi chú trainer:\n${trainerNotes || "- chưa có"}

Kịch bản:
${SCRIPT.map((s) => `## ${SECTION_LABEL[s.section]}\n${s.steps.map((x) => `- ${x}`).join("\n")}`).join("\n\n")}`;

  const result = streamText({ model: model(), system, messages: await convertToModelMessages(messages) });
  return createUIMessageStreamResponse({ stream: toUIMessageStream({ stream: result.stream }) });
}
