import "server-only";
import { DAYS, READS_PER_DAY, TESTS, SECTION_LABEL, BOOTCAMP_DAYS, RAMP } from "./curriculum";
import { taskComplete, practicePassedCount, type HireData, type Progress } from "./progress";

// Coach Mai: a rule-based guide that always knows the hire's single next action.
// Rules are deterministic (no AI) so the push is reliable; the AI chat sits on top.

export const COACH_NAME = "Coach Mai";

export type Nudge = { level: "info" | "warn" | "urgent"; text: string };
export type CoachView = {
  greeting: string;
  nextAction: { title: string; why: string; href?: string } | null;
  nudges: Nudge[];
  showTour: boolean;
};

export const TOUR_TASK_ID = "tour-done";

export const TOUR_STEPS = [
  { title: "Chào bạn, mình là Coach Mai", body: "Mình sẽ đi cùng bạn suốt 5 ngày bootcamp. Mỗi lúc bạn mở app, mình sẽ chỉ đúng một việc tiếp theo cần làm." },
  { title: "5 ngày, mỗi ngày một phần kịch bản", body: "Ngày 1 quy trình và mở đầu, ngày 2 khám phá nhu cầu (ngày nặng nhất), ngày 3 giới thiệu và chốt, ngày 4 cả kịch bản, ngày 5 xử lí từ chối và tốt nghiệp." },
  { title: "Không bỏ qua được bước nào", body: "Một ngày chỉ mở khi ngày trước xong hết việc bắt buộc và bạn đã đạt bài role-play test của trainer. Chiều ngày 3 bạn bắt đầu gọi thật cho lead cũ." },
  { title: "Mỗi việc đều có bài nộp", body: "Không có ô tích cho xong. Mỗi việc bạn viết kết quả thật: câu EC đã nói, điều bạn học được, link ghi âm. Trainer đọc từng bài và có thể yêu cầu làm lại." },
  { title: "Kiến thức phải vào, không chỉ đọc qua", body: "Ngày 0 có quiz đầu vào (đạt từ 85%), mỗi ngày có bài kiểm tra nhanh. Làm lại bao nhiêu lần cũng được, tính lần cao nhất. Trainer thấy điểm của bạn." },
  { title: "Đọc kịch bản 25 lần mỗi ngày", body: "Nghe thì nhiều, nhưng đó là cách nhanh nhất. Thấy chán là đang làm đúng. Bấm +1 mỗi lần đọc xong." },
  { title: "Luyện với phụ huynh AI", body: "Bạn có thể gọi thử với phụ huynh AI bao nhiêu lần cũng được. Mỗi phiên được chấm điểm và chỉ ra đúng một điều cần sửa." },
  { title: "60 ngày để chứng minh", body: "Đây là vị trí theo hiệu suất. Mình ở đây để bạn không bao giờ phải đoán mình đang ở đâu. Bắt đầu thôi!" },
];

export function coachFor(data: HireData, p: Progress, now: Date = new Date()): CoachView {
  const first = data.user.name.split(" ").at(-1) ?? data.user.name;
  const hour = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", hour12: false }).format(now));
  const showTour = !data.done.has(TOUR_TASK_ID);
  const nudges: Nudge[] = [];

  if (p.status === "not_started") {
    return { greeting: `Chào ${first}! Khóa của bạn chưa bắt đầu.`, nextAction: null, nudges, showTour };
  }

  if (p.status === "graduated") {
    const r = p.ramp!;
    const todayLogged = r.last7.some((l) => l.logDate === new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(now));
    if (!todayLogged && hour >= 17) nudges.push({ level: "warn", text: "Bạn chưa ghi nhật ký gọi hôm nay. Ghi trước khi check-in cuối ngày nhé." });
    if (!data.survey) nudges.push({ level: "info", text: "Khảo sát ngày 6 đang chờ bạn: 5 câu, trả lời riêng, chỉ trainer đọc." });
    const next = !r.gate1Passed
      ? { title: `Cổng 1: ${r.gate1QualifyingDays}/${RAMP.gate1.daysNeeded} ngày đạt trong 7 ngày gần nhất`, why: `Mỗi ngày cần ≥${RAMP.gate1.minConversations} hội thoại ≥3 phút và không mất lead nào vào kho SLA.`, href: "/hoc-vien#ramp" }
      : !r.gate2Passed
        ? { title: "Cổng 2: tư vấn → chốt", why: "Giữ tỉ lệ chốt đạt mục tiêu 1 tuần để mở toàn bộ lượng lead.", href: "/hoc-vien#ramp" }
        : { title: "Bạn đã mở toàn bộ lượng lead", why: "Giữ nhịp: game tape mỗi ngày, một kỹ năng mỗi buổi với trainer." };
    return { greeting: `${first}, bạn đã tốt nghiệp. Giờ là chế độ săn (hunt mode).`, nextAction: next, nudges, showTour: false };
  }

  if (p.blockedBy) {
    const t = TESTS[p.blockedBy.testId];
    nudges.push({ level: "urgent", text: `${t.title} chưa đạt. Trainer ghi: "${p.blockedBy.notes ?? "xem phản hồi"}". Luyện đúng điểm đó rồi xin thi lại.` });
  }
  const redo = [...data.reports.values()].filter((r) => r.status === "redo");
  if (redo.length) nudges.push({ level: "urgent", text: `Trainer yêu cầu làm lại ${redo.length} bài nộp. Sửa theo nhận xét rồi nộp lại để mở ngày tiếp theo.` });
  if (p.daysBehind > 0) nudges.push({ level: "urgent", text: `Bạn đang chậm ${p.daysBehind} ngày so với lịch khóa. Làm xong ngày ${p.unlockedDay} trước, mình sẽ ưu tiên giúp bạn.` });
  if (p.aheadOfCalendar) nudges.push({ level: "info", text: `Bạn đã xong việc của hôm nay. Ngày ${p.unlockedDay} mở vào ngày mai. Tranh thủ luyện thêm với phụ huynh AI hoặc đọc kịch bản.` });

  const day = DAYS.find((d) => d.day === p.activeDay)!;
  const reads = data.reads.get(day.day) ?? 0;
  const readsTask = day.tasks.find((t) => t.type === "reads");
  if (readsTask && reads < READS_PER_DAY) {
    if (hour >= 11 && reads < 10) nudges.push({ level: "warn", text: `Mới ${reads}/${READS_PER_DAY} lần đọc. Đến trưa nên được 10 lần để chiều kịp.` });
    if (hour >= 16 && reads < 20) nudges.push({ level: "warn", text: `Còn ${READS_PER_DAY - reads} lần đọc. Làm phần còn lại tối nay trước check-in cuối ngày.` });
  }
  const dialTask = day.tasks.find((t) => t.type === "dials");
  if (dialTask && !data.done.has(dialTask.id) && hour >= 17) nudges.push({ level: "warn", text: "Chưa có nhật ký gọi hôm nay. Ghi ngay sau ca gọi, rồi dọn CRM." });
  const test = day.tasks.find((t) => t.type === "test");
  if (test && !p.blockedBy && !taskComplete(data, test, day.day)) nudges.push({ level: "info", text: `Hôm nay có ${TESTS[test.testId!].title}: ${TESTS[test.testId!].covers}. Luyện với phụ huynh AI trước khi thi.` });

  // The single next action: the first unfinished required task of the active day, in order.
  let nextAction: CoachView["nextAction"] = null;
  if (!p.aheadOfCalendar) {
    const t = day.tasks.find((task) => task.required && !taskComplete(data, task, day.day));
    if (t) {
      const why =
        t.type === "practice"
          ? `Cần ${t.sessions} phiên đạt ≥7 điểm phần "${SECTION_LABEL[t.section!]}" (đã có ${practicePassedCount(data, t)}).`
          : t.type === "reads"
            ? `Đã đọc ${reads}/${READS_PER_DAY}. Bạn cần thuộc chữ để còn nghe phụ huynh nói.`
            : t.type === "report"
            ? `Viết và nộp: ${t.prompt}`
            : t.type === "quiz"
              ? `Cần đạt ≥${t.passPercent}%. Làm lại không giới hạn; đọc lại bài trước khi làm lại.`
            : t.type === "test"
              ? "Trainer chấm đạt/không đạt. Đạt thì mở ngày tiếp theo."
              : t.detail ?? day.focus;
      nextAction = {
        title: t.title,
        why,
        href: t.type === "practice" ? `/hoc-vien/luyen-tap?section=${t.section}` : t.type === "quiz" ? `/hoc-vien/quiz/${t.quizKey}` : `/hoc-vien#task-${t.id}`,
      };
    }
  }

  const greeting =
    day.day === 0
      ? `Chào ${first}! Ngày 0: chuẩn bị trước khi vào bootcamp.`
      : day.day === BOOTCAMP_DAYS
        ? `${first}, hôm nay tốt nghiệp. Bạn đã luyện cho ngày này cả tuần.`
        : `Chào ${first}! Ngày ${day.day}/${BOOTCAMP_DAYS}: ${day.title}.`;

  return { greeting, nextAction, nudges, showTour };
}
