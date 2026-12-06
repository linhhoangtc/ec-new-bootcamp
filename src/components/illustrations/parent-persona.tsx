import { BrandGradient, C, Frame, T, roundedBottom } from "./brand";

const FACTS = [
  "30–45 tuổi",
  "Văn phòng, chủ shop, giáo viên, kinh doanh nhỏ",
  "Sống ở thành phố lớn, dùng Facebook và Zalo",
  "1–2 con, 8–16 tuổi",
  "Sợ con tụt lại phía sau, sợ mất kết nối với con",
];
const QUOTES = ["“Con lười, không có động lực”", "“Suốt ngày dán mắt vào điện thoại”", "“Nói thì lườm, quát thì im”"];

export function ParentPersona() {
  return (
    <Frame
      height={470}
      label="Chân dung Mẹ TeenCare: 30–45 tuổi, văn phòng, chủ shop hoặc giáo viên, thành phố lớn, 1–2 con 8–16 tuổi. Mẹ hay nói: con lười không có động lực; suốt ngày dán mắt vào điện thoại; nói thì lườm, quát thì im. Mẹ muốn an tâm, được tôn trọng, lấy lại quyền làm mẹ."
    >
      <defs>
        <BrandGradient id="g-persona" />
        <clipPath id="c-persona">
          <circle cx={130} cy={150} r={52} />
        </clipPath>
      </defs>
      <T x={480} y={40} size={24} weight={700} anchor="middle">
        Chân dung “Mẹ TeenCare”: người mình gọi
      </T>
      <rect x={30} y={62} width={900} height={380} rx={20} fill={C.white} stroke={C.border} strokeWidth={1.5} />

      {/* avatar: the one strong amber element */}
      <circle cx={130} cy={150} r={52} fill="url(#g-persona)" />
      <g clipPath="url(#c-persona)">
        <circle cx={130} cy={134} r={20} fill={C.heading} />
        <rect x={118} y={150} width={24} height={16} fill={C.heading} />
        <path d="M86 206a44 44 0 0 1 88 0z" fill={C.heading} />
      </g>
      <T x={205} y={128} size={22} weight={700}>
        Mẹ TeenCare
      </T>
      <T x={205} y={152} size={14} weight={700}>
        NGƯỜI QUYẾT ĐỊNH CHÍNH TRONG NHÀ
      </T>
      <T x={205} y={176} size={15}>
        Mệt mỏi nhưng rất yêu con.
      </T>
      <T x={205} y={200} size={14}>
        Mẹ tự trả lời: Why change · Why us · Why now
      </T>

      {FACTS.map((f, i) => {
        const y = 240 + i * 30;
        return (
          <g key={f}>
            <rect x={60} y={y - 11} width={10} height={10} rx={3} fill={C.amber} />
            <T x={80} y={y} size={16}>
              {f}
            </T>
          </g>
        );
      })}

      {/* speech bubbles */}
      <T x={570} y={86} size={14} weight={700}>
        MẸ HAY NÓI
      </T>
      {QUOTES.map((q, i) => {
        const y = 96 + i * 96;
        return (
          <g key={q}>
            <rect x={570} y={y} width={330} height={66} rx={20} fill={C.creamDeep} />
            <path d={`M604 ${y + 66}L590 ${y + 82}L634 ${y + 66}Z`} fill={C.creamDeep} />
            <T x={735} y={y + 40} size={16} weight={600} anchor="middle" italic>
              {q}
            </T>
          </g>
        );
      })}

      <path d={roundedBottom(30, 392, 900, 50, 20)} fill={C.amberLight} />
      <T x={480} y={423} size={17} weight={700} anchor="middle">
        Muốn: an tâm, được tôn trọng, lấy lại quyền làm mẹ
      </T>
    </Frame>
  );
}
