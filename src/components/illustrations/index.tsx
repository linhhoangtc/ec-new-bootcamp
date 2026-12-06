import type { FC } from "react";
import { Roadmap5Days } from "./roadmap-5-days";
import { CallFlow } from "./call-flow";
import { PullingTeeth } from "./pulling-teeth";
import { ClosingLoops } from "./closing-loops";
import { CrmPipeline } from "./crm-pipeline";
import { ParentPersona } from "./parent-persona";
import { ObjectionMap } from "./objection-map";
import { GraduationScorecard } from "./graduation-scorecard";
import { ScriptReps } from "./script-reps";

export type Illustration = { title: string; Component: FC };

// Lesson Markdown references these by id with a paragraph that is exactly `{{illustration:<id>}}`.
// Every component is a plain inline SVG (no hooks, no images), so it renders on the server and in client slides.
export const ILLUSTRATIONS: Record<string, Illustration> = {
  "roadmap-5-days": { title: "Lộ trình bootcamp 5 ngày và 3 cổng", Component: Roadmap5Days },
  "call-flow": { title: "Khung cuộc gọi: 4 chặng, 1 vòng lặp", Component: CallFlow },
  "pulling-teeth": { title: "Thang khám phá: “nhổ răng” từng tầng", Component: PullingTeeth },
  "closing-loops": { title: "Hệ thống chốt: giá → im lặng → 5 câu chốt", Component: ClosingLoops },
  "crm-pipeline": { title: "Pipeline CRM và 4 luật thu hồi (SLA)", Component: CrmPipeline },
  "parent-persona": { title: "Chân dung “Mẹ TeenCare”", Component: ParentPersona },
  "objection-map": { title: "Bản đồ 5 từ chối chính", Component: ObjectionMap },
  "graduation-scorecard": { title: "Phiếu chấm tốt nghiệp 9 dòng", Component: GraduationScorecard },
  "script-reps": { title: "25 lượt đọc to mỗi ngày", Component: ScriptReps },
};
