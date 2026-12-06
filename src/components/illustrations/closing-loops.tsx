import { ArrowHead, BrandGradient, C, Frame, Lines, T } from "./brand";

const PILLS = [["Lý do"], ["Giả định"], ["Nhìn rộng"], ["Thang 1–10"], ["Tốt nhất /", "tệ nhất"]];
const PX = (i: number) => 32 + i * 188;
const PY = 300;
const PW = 140;
const PH = 60;

export function ClosingLoops() {
  return (
    <Frame
      height={500}
      label="Hệ thống chốt: nói giá rồi im lặng; vòng đầu hỏi chương trình có giúp con tiến gần hơn không và điều mẹ lo nhất; rồi 5 câu chốt theo thứ tự: 1 Lý do, 2 Giả định, 3 Nhìn rộng, 4 Thang 1–10, 5 Tốt nhất/tệ nhất, giữa mỗi câu là AAA: đồng ý, liên kết, hỏi."
    >
      <defs>
        <BrandGradient id="g-closing" />
        <ArrowHead id="a-closing" />
      </defs>
      <T x={480} y={40} size={24} weight={700} anchor="middle">
        Hệ thống chốt: giá → im lặng → 5 câu chốt
      </T>

      {/* the one strong amber element */}
      <rect x={330} y={66} width={300} height={56} rx={20} fill="url(#g-closing)" />
      <T x={480} y={102} size={22} weight={700} anchor="middle">
        Nói giá → im lặng
      </T>
      <line x1={480} y1={122} x2={480} y2={158} stroke={C.heading} strokeWidth={3} markerEnd="url(#a-closing)" />

      <rect x={170} y={162} width={620} height={86} rx={16} fill={C.white} stroke={C.amber} strokeWidth={2} />
      <T x={190} y={190} size={17} weight={700}>
        Vòng đầu
      </T>
      <T x={190} y={214} size={15}>
        “Chương trình có giúp con tiến gần hơn đến [mục tiêu mẹ kể] không?”
      </T>
      <T x={190} y={236} size={15}>
        → “Điều mẹ lo nhất là gì: hiệu quả, uy tín hay tài chính?”
      </T>
      <line x1={480} y1={248} x2={480} y2={284} stroke={C.heading} strokeWidth={3} markerEnd="url(#a-closing)" />

      {PILLS.map((lines, i) => {
        const x = PX(i);
        const c = x + PW / 2;
        return (
          <g key={lines[0]}>
            <rect x={x} y={PY} width={PW} height={PH} rx={20} fill={C.creamDeep} stroke={C.amber} strokeWidth={2} />
            <circle cx={c} cy={PY} r={15} fill={C.amberLight} stroke={C.white} strokeWidth={3} />
            <T x={c} y={PY + 5} size={15} weight={700} anchor="middle">
              {i + 1}
            </T>
            <Lines x={c} y={lines.length === 1 ? PY + 40 : PY + 31} lines={lines} size={15} weight={700} anchor="middle" lineHeight={19} />
            {i < PILLS.length - 1 && (
              <>
                <rect x={x + PW + 4} y={PY + 19} width={40} height={22} rx={11} fill={C.heading} />
                <T x={x + PW + 24} y={PY + 35} size={14} weight={700} fill={C.white} anchor="middle">
                  AAA
                </T>
              </>
            )}
          </g>
        );
      })}

      <T x={480} y={398} size={16} anchor="middle">
        AAA = Đồng ý · Liên kết · Hỏi — câu cuối luôn là một câu hỏi
      </T>
      <T x={480} y={422} size={14} anchor="middle">
        Câu 5 chỉ dùng khi chính sách hoàn tiền đã được xác nhận. Không bao giờ tự giảm giá.
      </T>

      <rect x={230} y={444} width={500} height={40} rx={20} fill={C.cream} stroke={C.amber} strokeWidth={2} />
      <T x={480} y={470} size={16} weight={700} anchor="middle">
        Hết câu chốt → L4.2 + giờ gọi lại cụ thể
      </T>
    </Frame>
  );
}
