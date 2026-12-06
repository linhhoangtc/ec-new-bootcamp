import { ArrowHead, C, Frame, Lines, T } from "./brand";

// Fills brighten towards "Chốt", the one strong amber element.
const STEPS = [
  { title: "Mở đầu", lines: ["dưới 45 giây"], fill: C.cream },
  { title: "Khám phá", lines: ["hiện tại → mục tiêu", "→ nỗi đau → tóm tắt"], fill: C.creamDeep },
  { title: "Giới thiệu", lines: ["≤ 3 phút", "vấn đề → giải pháp", "→ ai thực hiện"], fill: C.amberLight },
  { title: "Chốt", lines: ["nói giá → im lặng"], fill: C.amber },
];

const X0 = 24;
const W = 220;
const STEP = 228;
const Y = 90;
const H = 126;
const NOTCH = 24;

function chevron(x: number, first: boolean): string {
  const tip = x + W;
  const mid = Y + H / 2;
  return `M${x} ${Y}H${tip - NOTCH}L${tip} ${mid}L${tip - NOTCH} ${Y + H}H${x}${first ? "" : `L${x + NOTCH} ${mid}`}Z`;
}

export function CallFlow() {
  return (
    <Frame
      height={430}
      label="Khung cuộc gọi 4 chặng: Mở đầu dưới 45 giây; Khám phá: hiện tại, mục tiêu, nỗi đau, tóm tắt; Giới thiệu dưới 3 phút: vấn đề, giải pháp, ai thực hiện; Chốt: nói giá rồi im lặng. Vòng lặp chốt khi mẹ chưa nói có. Không chốt thì đặt lịch gọi tiếp ngay trong cuộc gọi."
    >
      <defs>
        <ArrowHead id="a-callflow" />
      </defs>
      <T x={480} y={44} size={24} weight={700} anchor="middle">
        Khung cuộc gọi: 4 chặng, 1 vòng lặp
      </T>

      {STEPS.map((s, i) => {
        const x = X0 + i * STEP;
        const first = i === 0;
        const c = x + W / 2 + (first ? 0 : 8);
        const nx = x + (first ? 20 : 44);
        return (
          <g key={s.title}>
            <path d={chevron(x, first)} fill={s.fill} stroke={C.white} strokeWidth={2} />
            <circle cx={nx} cy={Y + 22} r={13} fill={C.heading} />
            <T x={nx} y={Y + 27} size={14} weight={700} fill={C.white} anchor="middle">
              {i + 1}
            </T>
            <T x={c} y={Y + 48} size={20} weight={700} anchor="middle">
              {s.title}
            </T>
            <Lines x={c} y={Y + 72} lines={s.lines} size={15} fill={C.heading} anchor="middle" lineHeight={20} />
          </g>
        );
      })}

      {/* loop under "Chốt" */}
      <path d="M880 216C880 300 740 300 740 222" fill="none" stroke={C.heading} strokeWidth={3} markerEnd="url(#a-callflow)" />
      <T x={810} y={325} size={15} weight={700} anchor="middle">
        Vòng lặp khi chưa “có”
      </T>
      <T x={810} y={345} size={14} anchor="middle">
        giá trị → nỗi lo → 5 câu chốt
      </T>

      <T x={X0} y={262} size={15}>
        Xong chặng này mới sang chặng sau; lệch thì quay về lộ trình chính.
      </T>
      <T x={X0} y={287} size={15}>
        Tóm tắt, mẹ nói “đúng”, rồi mới báo giá.
      </T>

      <rect x={150} y={372} width={660} height={42} rx={21} fill={C.cream} stroke={C.amber} strokeWidth={2} />
      <T x={480} y={399} size={16} weight={700} anchor="middle">
        Không chốt → đặt lịch gọi tiếp ngay trong cuộc gọi
      </T>
    </Frame>
  );
}
