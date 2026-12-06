import { ArrowHead, C, Frame, Lines, T } from "./brand";

// Fills brighten towards L7.1 (the one strong amber element); L8 is a green status outline.
const STAGES = [
  { code: "L1", name: ["Mới"], fill: C.cream, stroke: C.border, text: C.heading },
  { code: "L3", name: ["Không nghe /", "Hẹn gọi lại"], fill: C.creamDeep, stroke: C.border, text: C.heading },
  { code: "L4.1", name: ["Chưa tư vấn", "xong"], fill: C.amberLight, stroke: C.border, text: C.heading },
  { code: "L4.2", name: ["Đã tư vấn"], fill: C.amberLight, stroke: C.border, text: C.heading },
  { code: "L7.1", name: ["Chờ thanh toán"], fill: C.amber, stroke: C.border, text: C.heading },
  { code: "L8", name: ["Đã thanh toán"], fill: C.white, stroke: C.success, text: C.success },
];
const SLA = ["L1 quá 30 phút", "L3 dưới 3 cuộc gọi", "L4 đứng yên 7 ngày", "L7.1 quá 24 giờ"];

const X0 = 20;
const W = 140;
const STEP = 156;
const Y = 78;
const H = 84;
const MID = Y + H / 2;
const cx = (i: number) => X0 + i * STEP + W / 2;

function Branch({ x, code, name }: { x: number; code: string; name: string }) {
  return (
    <>
      <rect x={x} y={196} width={W} height={52} rx={16} fill={C.white} stroke={C.danger} strokeWidth={2} />
      <T x={x + W / 2} y={217} size={16} weight={700} fill={C.danger} anchor="middle">
        {code}
      </T>
      <T x={x + W / 2} y={238} size={15} fill={C.danger} anchor="middle">
        {name}
      </T>
    </>
  );
}

export function CrmPipeline() {
  return (
    <Frame
      height={445}
      label="Pipeline CRM: L1 Mới, L3 Không nghe hoặc hẹn gọi lại, L4.1 Chưa tư vấn xong, L4.2 Đã tư vấn, L7.1 Chờ thanh toán, L8 Đã thanh toán; nhánh L2 Sai số hoặc trùng và L5 Từ chối. Luật SLA: L1 quá 30 phút, L3 dưới 3 cuộc gọi, L4 đứng yên 7 ngày, L7.1 quá 24 giờ thì lead về kho SLA."
    >
      <defs>
        <ArrowHead id="a-crm" />
        <ArrowHead id="a-crm-danger" color={C.danger} />
      </defs>
      <T x={480} y={40} size={24} weight={700} anchor="middle">
        Pipeline CRM và 4 luật thu hồi (SLA)
      </T>

      {STAGES.map((s, i) => {
        const x = X0 + i * STEP;
        return (
          <g key={s.code}>
            <rect x={x} y={Y} width={W} height={H} rx={16} fill={s.fill} stroke={s.stroke} strokeWidth={s.stroke === C.border ? 1.5 : 2} />
            <T x={cx(i)} y={Y + 30} size={18} weight={700} fill={s.text} anchor="middle">
              {s.code}
            </T>
            <Lines x={cx(i)} y={s.name.length === 1 ? Y + 58 : Y + 52} lines={s.name} size={15} fill={s.text} anchor="middle" lineHeight={19} />
            {i < STAGES.length - 1 && (
              <line x1={x + W + 1} y1={MID} x2={x + STEP - 1} y2={MID} stroke={C.heading} strokeWidth={2.5} markerEnd="url(#a-crm)" />
            )}
          </g>
        );
      })}

      {/* branches */}
      <line x1={cx(0)} y1={Y + H} x2={cx(0)} y2={194} stroke={C.danger} strokeWidth={2} markerEnd="url(#a-crm-danger)" />
      <Branch x={X0} code="L2" name="Sai số / trùng" />
      <path d={`M${cx(2)} ${Y + H}V178H480V194`} fill="none" stroke={C.danger} strokeWidth={2} markerEnd="url(#a-crm-danger)" />
      <path d={`M${cx(3)} ${Y + H}V178H480`} fill="none" stroke={C.danger} strokeWidth={2} />
      <Branch x={410} code="L5" name="Từ chối" />

      {/* SLA rules */}
      <T x={20} y={292} size={17} weight={700}>
        CRM tự thu hồi lead khi:
      </T>
      {SLA.map((s, i) => {
        const x = 20 + i * 196;
        const y = 306;
        return (
          <g key={s}>
            <rect x={x} y={y} width={190} height={44} rx={16} fill={C.cream} stroke={C.amber} strokeWidth={2} />
            <path d={`M${x + 20} ${y + 10}L${x + 32} ${y + 32}H${x + 8}Z`} fill={C.amber} />
            <T x={x + 20} y={y + 30} size={14} weight={700} anchor="middle">
              !
            </T>
            <T x={x + 40} y={y + 29} size={14} weight={700}>
              {s}
            </T>
          </g>
        );
      })}
      <line x1={804} y1={328} x2={828} y2={328} stroke={C.danger} strokeWidth={2.5} markerEnd="url(#a-crm-danger)" />
      <rect x={834} y={306} width={106} height={44} rx={16} fill={C.white} stroke={C.danger} strokeWidth={2} />
      <T x={887} y={325} size={15} weight={700} fill={C.danger} anchor="middle">
        Lead về
      </T>
      <T x={887} y={343} size={15} weight={700} fill={C.danger} anchor="middle">
        kho SLA
      </T>

      <T x={480} y={400} size={15} anchor="middle">
        Ghi log mọi cuộc gọi trong 10 phút · không tự đóng Lost khi chưa có lý do · checkout trước 17:40
      </T>
      <T x={480} y={424} size={14} anchor="middle">
        “Không ghi CRM = coi như chưa xảy ra / chưa làm việc.” (Playbook)
      </T>
    </Frame>
  );
}
