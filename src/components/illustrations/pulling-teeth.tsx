import { C, Frame, Lines, T } from "./brand";

const STEPS: { label: string[]; badge?: string }[] = [
  { label: ["Hiện tại của con"] },
  { label: ["Mục tiêu"] },
  { label: ["Điều gì cản trở?"] },
  { label: ["Vì sao?"] },
  { label: ["Kể thêm / cho ví dụ"], badge: "×3 tầng" },
  { label: ["Tóm tắt, gọi tên,", "xác nhận “đúng”"] },
];

const X0 = 40;
const W = 148;
const BASE = 450;
const treadY = (i: number) => 400 - i * 48;

function stairPath(): string {
  let d = `M${X0} ${BASE}`;
  STEPS.forEach((_, i) => {
    d += `V${treadY(i)}H${X0 + (i + 1) * W}`;
  });
  return `${d}V${BASE}Z`;
}

export function PullingTeeth() {
  return (
    <Frame
      height={490}
      label="Thang khám phá 6 tầng: hiện tại của con, mục tiêu, điều gì cản trở, vì sao, kể thêm hoặc cho ví dụ (lặp 3 tầng), rồi tóm tắt, gọi tên, xác nhận đúng. Nỗi đau chính là lời giới thiệu."
    >
      <T x={480} y={44} size={24} weight={700} anchor="middle">
        Thang khám phá: “nhổ răng” từng tầng
      </T>

      <path d={stairPath()} fill={C.creamDeep} stroke={C.amber} strokeWidth={3} strokeLinejoin="round" />

      {STEPS.map((s, i) => {
        const left = X0 + i * W;
        const right = left + W - 10;
        const y = treadY(i);
        return (
          <g key={s.label[0]}>
            <Lines x={right} y={y - 14 - (s.label.length - 1) * 20} lines={s.label} size={15} weight={700} anchor="end" lineHeight={20} />
            <circle cx={left + 20} cy={y + 24} r={12} fill={C.heading} />
            <T x={left + 20} y={y + 29} size={14} weight={700} fill={C.white} anchor="middle">
              {i + 1}
            </T>
            {s.badge && (
              <>
                <rect x={left + 42} y={y + 12} width={66} height={24} rx={12} fill={C.amber} />
                <T x={left + 75} y={y + 29} size={14} weight={700} anchor="middle">
                  {s.badge}
                </T>
              </>
            )}
          </g>
        );
      })}

      {/* side note in the empty air above the low steps */}
      <rect x={40} y={78} width={470} height={84} rx={16} fill={C.white} stroke={C.amber} strokeWidth={2} />
      <T x={60} y={110} size={18} weight={700}>
        Nỗi đau chính là lời giới thiệu
      </T>
      <T x={60} y={140} size={15}>
        Hiện tại và mục tiêu càng cụ thể, pitch càng có sức nặng.
      </T>

      <T x={40} y={190} size={15} weight={600}>
        3 công cụ “nhổ răng”:
      </T>
      <T x={40} y={213} size={15}>
        “Vì sao ạ?” · “Mẹ kể thêm cho cô với?” · “Cho cô một ví dụ gần đây?”
      </T>

      <T x={480} y={478} size={15} anchor="middle">
        Mỗi tầng: nhắc lại lời mẹ (mirroring) → hỏi tiếp → lượng hoá. Không khuyên, không giải thích.
      </T>
    </Frame>
  );
}
