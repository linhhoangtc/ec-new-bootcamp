import { BrandGradient, C, Frame, T } from "./brand";

const ROWS = ["Tuân thủ kịch bản", "Giọng điệu", "Tóm tắt", "Top 5 phản đối", "Mở đầu", "Khám phá", "Giới thiệu", "Cuộc gọi thật", "CRM"];
const CX = 480;
const CY = 305;
const R = 190;
const r1 = (v: number) => Math.round(v * 10) / 10;

export function GraduationScorecard() {
  return (
    <Frame
      height={572}
      label="Phiếu chấm tốt nghiệp 9 dòng xếp thành vòng: tuân thủ kịch bản, giọng điệu, tóm tắt, top 5 phản đối, mở đầu, khám phá, giới thiệu, cuộc gọi thật, CRM. Ở giữa: đạt 9/9 thì nhận lead mới từ ngày 6."
    >
      <defs>
        <BrandGradient id="g-grad" />
      </defs>
      <T x={480} y={40} size={24} weight={700} anchor="middle">
        Phiếu chấm tốt nghiệp: 9 dòng, đạt hết mới qua
      </T>

      <circle cx={CX} cy={CY} r={R} fill="none" stroke={C.creamDeep} strokeWidth={14} />
      {/* the one strong amber element */}
      <circle cx={CX} cy={CY} r={118} fill="url(#g-grad)" />
      <T x={CX} y={CY - 12} size={30} weight={700} anchor="middle">
        Đạt 9/9
      </T>
      <T x={CX} y={CY + 22} size={17} weight={600} anchor="middle">
        → lead mới từ ngày 6
      </T>
      <T x={CX} y={CY + 48} size={14} fill={C.heading} anchor="middle">
        Đạt / Không đạt, không điểm lẻ
      </T>

      {ROWS.map((label, i) => {
        const a = ((-90 + i * 40) * Math.PI) / 180;
        const cos = Math.cos(a);
        const sin = Math.sin(a);
        const nx = r1(CX + R * cos);
        const ny = r1(CY + R * sin);
        const side = cos > 0.35 ? "start" : cos < -0.35 ? "end" : "middle";
        const lx = side === "start" ? nx + 30 : side === "end" ? nx - 30 : nx;
        const ly = side === "middle" ? (sin < 0 ? ny - 32 : ny + 42) : ny + 6;
        return (
          <g key={label}>
            {/* small green status mark */}
            <circle cx={nx} cy={ny} r={20} fill={C.success} stroke={C.white} strokeWidth={3} />
            <path d={`M${nx - 8} ${ny}l6 6 10-11`} fill="none" stroke={C.white} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
            <T x={lx} y={ly} size={16} weight={700} anchor={side}>
              {i + 1}. {label}
            </T>
          </g>
        );
      })}

      <T x={480} y={560} size={15} anchor="middle">
        Bằng chứng: 2 role-play (dễ + khó), 2 cuộc gọi thật đã nộp, CRM ngày 4–5.
      </T>
    </Frame>
  );
}
