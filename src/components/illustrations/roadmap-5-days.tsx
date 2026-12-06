import { C, Frame, Lines, T, roundedTop } from "./brand";

const DAYS: { n: string; title: string[]; tag?: string }[] = [
  { n: "Ngày 0", title: ["Chuẩn bị"] },
  { n: "Ngày 1", title: ["Quy trình", "& Intro"] },
  { n: "Ngày 2", title: ["Discovery"], tag: "ngày nặng nhất" },
  { n: "Ngày 3", title: ["Pitch & chốt", "+ gọi thật"] },
  { n: "Ngày 4", title: ["Full", "kịch bản"] },
  { n: "Ngày 5", title: ["Xử lí", "từ chối &", "Tốt nghiệp"] },
];

const X0 = 16;
const W = 130;
const STEP = 138;
const Y = 95;
const H = 110;
const cx = (i: number) => X0 + i * STEP + W / 2;

// Gates sit under the timeline: after Ngày 2, on Ngày 4, on Ngày 5.
const GATES = [
  { x: X0 + 3 * STEP - 4, label: "Test #1", sub: "cuối Ngày 2 → mới gọi thật" },
  { x: cx(4), label: "Test #2", sub: "Ngày 4, full call" },
  { x: cx(5), label: "Tốt nghiệp 9/9", sub: "Ngày 5, 15:30" },
];

export function Roadmap5Days() {
  return (
    <Frame
      height={400}
      label="Lộ trình bootcamp 5 ngày: Ngày 0 chuẩn bị, Ngày 1 quy trình và Intro, Ngày 2 discovery (ngày nặng nhất), Ngày 3 pitch và chốt cộng gọi thật, Ngày 4 full kịch bản, Ngày 5 xử lí từ chối và tốt nghiệp. Ba cổng: Test #1 sau Ngày 2, Test #2 Ngày 4, Tốt nghiệp 9/9 Ngày 5. Lead mới từ ngày 6."
    >
      <T x={480} y={40} size={24} weight={700} anchor="middle">
        Lộ trình bootcamp 5 ngày và 3 cổng
      </T>

      {/* track behind the cards; the amber chevron (where the bootcamp leads) is the one strong accent */}
      <line x1={X0} y1={150} x2={850} y2={150} stroke={C.border} strokeWidth={4} />
      <path d="M846 118H928L944 150L928 182H846L860 150Z" fill={C.amber} />
      <T x={900} y={146} size={15} weight={700} anchor="middle">
        Lead mới
      </T>
      <T x={900} y={166} size={15} fill={C.heading} anchor="middle">
        từ ngày 6
      </T>

      {DAYS.map((d, i) => {
        const x = X0 + i * STEP;
        return (
          <g key={d.n}>
            <rect x={x} y={Y} width={W} height={H} rx={16} fill={C.white} stroke={C.border} strokeWidth={1.5} />
            <path d={roundedTop(x, Y, W, 34, 16)} fill={C.amberLight} />
            <T x={cx(i)} y={Y + 23} size={17} weight={700} anchor="middle">
              {d.n}
            </T>
            <Lines x={cx(i)} y={Y + 58} lines={d.title} size={15} weight={700} anchor="middle" lineHeight={19} />
            {d.tag && (
              <>
                <rect x={cx(i) - 60} y={Y - 28} width={120} height={22} rx={11} fill={C.white} stroke={C.danger} strokeWidth={1.5} />
                <T x={cx(i)} y={Y - 12} size={14} weight={700} fill={C.danger} anchor="middle">
                  {d.tag}
                </T>
              </>
            )}
          </g>
        );
      })}

      {GATES.map((g) => (
        <g key={g.label}>
          <line x1={g.x} y1={Y + H} x2={g.x} y2={247} stroke={C.heading} strokeWidth={2} strokeDasharray="4 4" />
          <path d={`M${g.x} 247L${g.x + 18} 265L${g.x} 283L${g.x - 18} 265Z`} fill={C.white} stroke={C.heading} strokeWidth={3} />
          <T x={g.x} y={307} size={15} weight={700} anchor="middle">
            {g.label}
          </T>
          <T x={g.x} y={326} size={14} anchor="middle">
            {g.sub}
          </T>
        </g>
      ))}

      <T x={480} y={375} size={15} anchor="middle">
        Mỗi cổng phải đạt mới đi tiếp. Ngày 0: quiz đầu vào ≥ 85% mới vào Ngày 1.
      </T>
    </Frame>
  );
}
