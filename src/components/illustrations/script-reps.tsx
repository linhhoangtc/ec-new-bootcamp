import { BrandGradient, C, Frame, Lines, T } from "./brand";

const N = 25;
const CW = 28;
const GAP = 8;
const X0 = 34;
const TY = 70;
const CH = 46;
const cellX = (n: number) => X0 + (n - 1) * (CW + GAP);
const r1 = (v: number) => Math.round(v * 10) / 10;

// Phases follow bài 1.8: 1–10 theo giấy, 11–19 che từng dòng, 20–25 không nhìn giấy.
const PHASES = [
  { from: 1, to: 10, label: "1–10: đọc theo giấy" },
  { from: 11, to: 19, label: "11–19: che từng dòng" },
  { from: 20, to: 25, label: "20–25: không nhìn giấy" },
];
const SESSIONS = [
  { title: "Sáng", icon: "sunrise" },
  { title: "Trưa", icon: "sun" },
  { title: "Cuối ngày", icon: "moon" },
] as const;

// Cells brighten with the phase; the last six (no paper) carry the one strong amber.
const fillFor = (n: number) => (n <= 10 ? C.creamDeep : n <= 19 ? C.amberLight : "url(#g-reps)");

function Icon({ kind, x, y }: { kind: (typeof SESSIONS)[number]["icon"]; x: number; y: number }) {
  if (kind === "sunrise") {
    return (
      <>
        <line x1={x - 24} y1={y + 8} x2={x + 24} y2={y + 8} stroke={C.heading} strokeWidth={3} strokeLinecap="round" />
        <path d={`M${x - 18} ${y + 8}a18 18 0 0 1 36 0z`} fill={C.amberLight} />
        <line x1={x} y1={y - 18} x2={x} y2={y - 26} stroke={C.heading} strokeWidth={2.5} strokeLinecap="round" />
        <line x1={x - 16} y1={y - 12} x2={x - 22} y2={y - 18} stroke={C.heading} strokeWidth={2.5} strokeLinecap="round" />
        <line x1={x + 16} y1={y - 12} x2={x + 22} y2={y - 18} stroke={C.heading} strokeWidth={2.5} strokeLinecap="round" />
      </>
    );
  }
  if (kind === "sun") {
    return (
      <>
        <circle cx={x} cy={y} r={16} fill={C.amberLight} />
        {Array.from({ length: 8 }, (_, k) => {
          const a = (k * Math.PI) / 4;
          const c = Math.cos(a);
          const s = Math.sin(a);
          return (
            <line
              key={k}
              x1={r1(x + 22 * c)}
              y1={r1(y + 22 * s)}
              x2={r1(x + 30 * c)}
              y2={r1(y + 30 * s)}
              stroke={C.heading}
              strokeWidth={2.5}
              strokeLinecap="round"
            />
          );
        })}
      </>
    );
  }
  // Crescent: outer semicircle (r 20) minus a shallower arc (r 24) over the same 40-unit chord.
  return <path d={`M${x + 8} ${y - 20}a20 20 0 1 0 0 40a24 24 0 0 1 0 -40z`} fill={C.heading} />;
}

export function ScriptReps() {
  return (
    <Frame
      height={430}
      label="25 lượt đọc to kịch bản mỗi ngày: lượt 1–10 đọc theo giấy, 11–19 che từng dòng, 20–25 không nhìn giấy. Chán là đang làm đúng. Trainer nghe ba lần mỗi ngày: sáng, trưa, cuối ngày."
    >
      <defs>
        <BrandGradient id="g-reps" />
      </defs>
      <T x={480} y={40} size={24} weight={700} anchor="middle">
        25 lượt đọc to mỗi ngày
      </T>

      {Array.from({ length: N }, (_, i) => i + 1).map((n) => {
        const x = cellX(n);
        return (
          <g key={n}>
            <rect x={x} y={TY} width={CW} height={CH} rx={8} fill={fillFor(n)} stroke={C.amber} strokeWidth={1.5} />
            <path d={`M${x + 7} ${TY + 25}l6 6 9-12`} fill="none" stroke={C.heading} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
            {(n === 1 || n % 5 === 0) && (
              <T x={x + CW / 2} y={TY + CH + 17} size={14} anchor="middle">
                {n}
              </T>
            )}
          </g>
        );
      })}

      {PHASES.map((p) => {
        const a = cellX(p.from) + 2;
        const b = cellX(p.to) + CW - 2;
        return (
          <g key={p.label}>
            <path d={`M${a} 142V148H${b}V142`} fill="none" stroke={C.body} strokeWidth={2} />
            <T x={(a + b) / 2} y={170} size={15} weight={700} anchor="middle">
              {p.label}
            </T>
          </g>
        );
      })}

      <T x={480} y={226} size={26} weight={700} anchor="middle">
        Chán là đang làm đúng
      </T>
      <T x={480} y={252} size={15} anchor="middle">
        Lượt đọc vội không được tính. Sai một chữ thì đọc lại từ đầu.
      </T>

      <T x={60} y={282} size={14} weight={700}>
        3 LẦN TRAINER NGHE MỖI NGÀY
      </T>
      {SESSIONS.map((s, i) => {
        const x = 60 + i * 285;
        const y = 292;
        return (
          <g key={s.title}>
            <rect x={x} y={y} width={270} height={116} rx={16} fill={C.white} stroke={C.border} strokeWidth={1.5} />
            <Icon kind={s.icon} x={x + 52} y={y + 58} />
            <T x={x + 100} y={y + 50} size={17} weight={700}>
              {s.title}
            </T>
            <Lines x={x + 100} y={y + 76} lines={["Trainer nghe 1 lượt,", "góp đúng 1 điểm sửa"]} size={15} lineHeight={20} />
          </g>
        );
      })}
    </Frame>
  );
}
