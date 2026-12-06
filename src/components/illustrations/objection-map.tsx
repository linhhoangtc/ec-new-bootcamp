import { C, Frame, Lines, T, roundedTop } from "./brand";

// Wording follows the objection map table in content/lessons/day5.md (09:00 block).
type Card = { head: string[]; truth: string[]; ask: string[]; close: string };
const CARDS: Card[] = [
  {
    head: ["“Để chị hỏi con nhé”"],
    truth: ["Mẹ còn lấn cấn ở phía mình,", "không phải để con quyết."],
    ask: ["“Con mà sẵn sàng là hôm nay", "mình đăng kí luôn đúng không?”"],
    close: "Câu chốt: 2 → 1",
  },
  {
    head: ["“Để chị hỏi anh nhà nhé”"],
    truth: ["Mẹ đã muốn; bố cần yên tâm về", "hiệu quả, uy tín, giá."],
    ask: ["“Hỏi lại ý chồng cho chắc thôi,", "hay mình còn phân vân gì ạ?”"],
    close: "Câu chốt: 2 → 1 → 5 (*)",
  },
  {
    head: ["“Để chị suy nghĩ thêm,", "em gửi Zalo nhé”"],
    truth: ["1 trong 3 nỗi lo chưa được gọi", "tên, hoặc chưa quan tâm thật."],
    ask: ["“Thế mẹ cần suy nghĩ trong", "bao lâu?”"],
    close: "Câu chốt: 1 → 3 → 4 → L4.2",
  },
  {
    head: ["“Chị thấy giá cao”"],
    truth: ["Chưa thấy giá trị tương xứng;", "số ít kẹt tiền. Giữ nguyên giá."],
    ask: ["“Tức là mình đang thấy giá cao", "quá hay rẻ quá hay sao ạ?”"],
    close: "Câu chốt: 2 → 3 → 4",
  },
  {
    head: ["“Chị sợ học online", "không hiệu quả”"],
    truth: ["Con không tập trung, không được", "kèm sát, hoặc thiếu tương tác."],
    ask: ["“Mẹ từng cho con học online", "chưa?” → lớp nhỏ 5–10 bạn."],
    close: "Câu chốt: 1 → 2 → chốt hồ sơ",
  },
];
const POS: [number, number][] = [
  [30, 68],
  [335, 68],
  [640, 68],
  [30, 322],
  [335, 322],
];
const CW = 290;
const CH = 236;

const RULES = [
  "Bước 0: ghi nhận rồi chốt tiếp;",
  "chỉ xử lí khi mẹ nhắc lại lần 2.",
  "Cô lập: “Ngoài điều này, còn gì",
  "khiến mẹ chưa yên tâm không ạ?”",
  "AAA: Đồng ý → Liên kết → Hỏi.",
  "Không cãi, không giảm giá.",
  "Câu cuối luôn là một câu hỏi.",
];

export function ObjectionMap() {
  return (
    <Frame
      height={580}
      label="Bản đồ 5 từ chối chính: hỏi con, hỏi chồng hoặc vợ, để chị suy nghĩ hoặc gửi Zalo, giá cao, sợ học online không hiệu quả; mỗi thẻ có ý thật đằng sau, câu hỏi lại của TeenCare và thứ tự câu chốt chung."
    >
      <T x={480} y={40} size={24} weight={700} anchor="middle">
        Bản đồ 5 từ chối chính: ý thật và câu hỏi lại
      </T>

      {CARDS.map((card, i) => {
        const [x, y] = POS[i];
        return (
          <g key={card.head[0]}>
            <rect x={x} y={y} width={CW} height={CH} rx={16} fill={C.white} stroke={C.border} strokeWidth={1.5} />
            <path d={roundedTop(x, y, CW, 60, 16)} fill={C.creamDeep} />
            <circle cx={x + 24} cy={y + 30} r={14} fill={C.amber} />
            <T x={x + 24} y={y + 35} size={15} weight={700} anchor="middle">
              {i + 1}
            </T>
            <Lines x={x + 46} y={card.head.length === 1 ? y + 37 : y + 26} lines={card.head} size={16} weight={700} lineHeight={22} />
            <T x={x + 16} y={y + 86} size={14} weight={700}>
              Ý thật
            </T>
            <Lines x={x + 16} y={y + 106} lines={card.truth} size={15} lineHeight={18} />
            <T x={x + 16} y={y + 150} size={14} weight={700}>
              Hỏi lại
            </T>
            <Lines x={x + 16} y={y + 170} lines={card.ask} size={15} fill={C.heading} italic lineHeight={18} />
            <T x={x + 16} y={y + 222} size={14} weight={700} fill={C.body}>
              {card.close}
            </T>
          </g>
        );
      })}

      {/* shared rules */}
      <rect x={640} y={322} width={CW} height={CH} rx={16} fill={C.cream} stroke={C.amber} strokeWidth={2} />
      <T x={656} y={348} size={16} weight={700}>
        Luật chung
      </T>
      <Lines x={656} y={372} lines={RULES} size={14} lineHeight={18} />
      <Lines
        x={656}
        y={506}
        lines={["1 Lý do · 2 Giả định · 3 Lùi lại", "4 Thang 1–10 · 5 Tốt/tệ nhất", "(*) khi chính sách hoàn tiền rõ"]}
        size={14}
        lineHeight={18}
      />
    </Frame>
  );
}
