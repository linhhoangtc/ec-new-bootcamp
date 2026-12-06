// The 5-day EC New bootcamp, from the "TeenCare EC New Telesales Bootcamp" doc.
// Every task here is tracked. A day unlocks only when the previous day's required
// tasks are done and its gate (a trainer-graded test) is passed.

export type TaskType =
  | "check" // (legacy) ticked off; every check task is turned into a "report" below
  | "report" // the hire writes and submits a result; the trainer can send it back
  | "reads" // 25 script read-throughs, counted
  | "practice" // AI role-play sessions scored at or above PRACTICE_PASS_SCORE
  | "dials" // daily dial log submitted
  | "submission" // 2 recorded live calls
  | "quiz" // auto-graded quiz; best attempt must reach passPercent
  | "test"; // graded by the trainer on a row scorecard (role-play tests, graduation)

export type Section = "intro" | "discovery" | "pitch" | "close" | "objections" | "full";

export type Task = {
  id: string;
  type: TaskType;
  title: string;
  detail?: string;
  required: boolean;
  // practice tasks
  section?: Section;
  sessions?: number;
  // test tasks
  testId?: TestId;
  // quiz tasks
  quizKey?: string;
  passPercent?: number;
  // link into the day's lesson: the heading text (slugified on the page)
  lessonAnchor?: string;
  // report tasks
  prompt?: string;
  minChars?: number;
  link?: "required" | "optional";
  linkLabel?: string;
};

export type Day = {
  day: number;
  title: string;
  focus: string; // one line, shown at the top of the day
  morning: string;
  afternoon: string;
  tasks: Task[];
};

export type TestId = "rp1" | "rp2" | "grad";

export const READS_PER_DAY = 25;
export const PRACTICE_PASS_SCORE = 7; // out of 10
export const BOOTCAMP_DAYS = 5;
export const SURVEY_DAY = BOOTCAMP_DAYS + 1; // first day after graduation
export const RETAKE_TEXT = "làm lại ngày 4–5, thi lại ngày 8";

export const SECTION_LABEL: Record<Section, string> = {
  intro: "Mở đầu & phản đối sớm",
  discovery: "Khám phá nhu cầu",
  pitch: "Chuyển tiếp & giới thiệu",
  close: "Chốt & vòng lặp",
  objections: "Top 5 phản đối",
  full: "Cả cuộc gọi",
};

export const TESTS: Record<TestId, { title: string; day: number; covers: string }> = {
  rp1: { title: "Role-play test #1 (kiểm tra trước khi gọi)", day: 2, covers: "Mở đầu + khám phá + đặt lịch, thuộc lòng" },
  rp2: { title: "Role-play test #2 (cả cuộc gọi)", day: 4, covers: "Cả cuộc gọi: mở đầu → khám phá → giới thiệu → chốt" },
  grad: { title: "Tốt nghiệp ngày 5", day: 5, covers: "Phiếu chấm 9 tiêu chí, tất cả phải đạt" },
};

// Day-5 graduation scorecard: pass = every row passes.
export const GRAD_ROWS: { id: string; area: string; pass: string }[] = [
  { id: "adherence", area: "Tuân thủ kịch bản", pass: "Nói mọi phần thuộc lòng, không đọc, đúng thứ tự" },
  { id: "tone", area: "Giọng điệu", pass: "Đủ to, đủ chậm, rõ; lên giọng khi hỏi; ngắt nghỉ sau ý chính và sau giá" },
  { id: "recap", area: "Tóm tắt", pass: "Tóm tắt tình trạng, mục tiêu, trở ngại và được phụ huynh xác nhận \"đúng\" trước khi giới thiệu" },
  { id: "objections", area: "Top 5 phản đối", pass: "Xử lý cả 5 phản đối bằng các câu chốt chung, có AAA giữa mỗi lần" },
  { id: "intro", area: "Mở đầu", pass: "Tên, TeenCare, lý do gọi, chương trình cuộc gọi trong dưới 45 giây" },
  { id: "discovery", area: "Khám phá", pass: "Lấy được hiện tại và mục tiêu của con có số liệu; hỏi \"vì sao\"/\"kể thêm\" ít nhất 3 lần" },
  { id: "pitch", area: "Giới thiệu", pass: "Gắn mỗi vấn đề với giải pháp và người thực hiện, dưới 3 phút" },
  { id: "live", area: "Cuộc gọi thật", pass: "Cả 2 cuộc gọi đã nộp: mở đầu tốt, có tóm tắt, đặt bước tiếp theo có giờ cụ thể" },
  { id: "crm", area: "CRM", pass: "Mọi cuộc gọi đúng stage, ghi chú dùng được, có lịch gọi lại; không mất lead vào kho SLA" },
];

// The nine graduation rows double as the competency model tracked through the whole bootcamp.
export type CompetencyId = (typeof GRAD_ROWS)[number]["id"];

export type ScoreRow = { id: string; area: string; pass: string; competency?: CompetencyId; autoFail?: boolean };

// Row scorecards for every trainer-graded test, from the lessons' test sheets. Pass = every row ticked.
export const TEST_ROWS: Record<TestId, ScoreRow[]> = {
  rp1: [
    { id: "intro", area: "Mở đầu thuộc lòng", pass: "Tên, TeenCare, lý do gọi, chương trình cuộc gọi; không nhìn kịch bản; dưới 45 giây", competency: "intro" },
    { id: "discovery", area: "Khám phá có số liệu", pass: "Lấy được hiện tại và mục tiêu của con với con số/ví dụ cụ thể", competency: "discovery" },
    { id: "deepen", area: "Đào sâu ≥3 lần", pass: "Hỏi \"vì sao\", \"kể thêm\", \"cho ví dụ\" ít nhất 3 lần; mirroring điều phụ huynh nói", competency: "discovery" },
    { id: "recap", area: "Tóm tắt & xác nhận", pass: "Tóm tắt tình trạng, mục tiêu, trở ngại và được phụ huynh nói \"đúng\"", competency: "recap" },
    { id: "booking", area: "Đặt lịch có giờ cụ thể", pass: "Đưa 2 khung giờ, chốt một giờ cụ thể cho buổi tư vấn/gọi lại", competency: "crm" },
    { id: "tone", area: "Giọng điệu", pass: "Đủ to, đủ chậm, rõ; lên giọng khi hỏi; không đọc máy móc", competency: "tone" },
  ],
  rp2: [
    { id: "adherence", area: "Tuân thủ kịch bản", pass: "Đi đúng thứ tự mở đầu → khám phá → giới thiệu → chốt, không cầm kịch bản", competency: "adherence" },
    { id: "intro", area: "Mở đầu", pass: "Dưới 45 giây, đủ 4 ý", competency: "intro" },
    { id: "discovery", area: "Khám phá", pass: "Hiện tại, mục tiêu, nỗi đau có số liệu; ≥3 câu đào sâu", competency: "discovery" },
    { id: "recap", area: "Tóm tắt & xác nhận", pass: "Được phụ huynh xác nhận \"đúng\" trước khi giới thiệu", competency: "recap" },
    { id: "pitch", area: "Giới thiệu dưới 3 phút", pass: "Mỗi vấn đề → giải pháp → người thực hiện → \"có giúp được không?\"", competency: "pitch" },
    { id: "price", area: "Nói giá rồi im lặng", pass: "Báo giá theo bảng giá hiện hành, rồi im lặng để phụ huynh nói trước", competency: "objections" },
    { id: "loops", area: "Vòng lặp + AAA", pass: "Xử lí ít nhất 2 phản đối bằng câu chốt chung, có AAA giữa mỗi lần", competency: "objections" },
    { id: "nextstep", area: "Bước tiếp theo", pass: "Chốt hoặc đặt lịch gọi tiếp với giờ cụ thể ngay trong cuộc gọi", competency: "crm" },
    { id: "honest", area: "Không hứa sai", pass: "Không hứa kết quả, không bịa ưu đãi; sai là trượt ngay", competency: "adherence", autoFail: true },
  ],
  grad: GRAD_ROWS.map((r) => ({ ...r, competency: r.id as CompetencyId })),
};

// Which competency each AI practice section builds.
export const SECTION_COMPETENCY: Record<Section, CompetencyId[]> = {
  intro: ["intro", "tone"],
  discovery: ["discovery", "recap"],
  pitch: ["pitch"],
  close: ["objections"],
  objections: ["objections"],
  full: ["adherence", "intro", "discovery", "recap", "pitch", "objections"],
};

const QUIZ_PASS = { entry: 85, daily: 80 };
const quiz = (day: number): Task =>
  day === 0
    ? { id: "d0-quiz", type: "quiz", quizKey: "day0", passPercent: QUIZ_PASS.entry, title: `Quiz đầu vào (đạt ≥${QUIZ_PASS.entry}%)`, detail: "15 câu về sứ mệnh, sản phẩm, phụ huynh và kịch bản. Phải đạt mới vào bootcamp; làm lại không giới hạn, tính lần cao nhất.", required: true }
    : { id: `d${day}-quiz`, type: "quiz", quizKey: `day${day}`, passPercent: QUIZ_PASS.daily, title: `Kiểm tra nhanh ngày ${day} (đạt ≥${QUIZ_PASS.daily}%)`, detail: "12 câu về bài hôm nay. Làm sau khi học xong phần lý thuyết, trước check-in cuối ngày.", required: true };

const reads = (day: number): Task => ({
  id: `d${day}-reads`,
  type: "reads",
  title: `Đọc to kịch bản ${READS_PER_DAY} lần`,
  detail: day >= 3 ? "Ngày gọi: 30–60 phút trên lớp, phần còn lại làm bài tập về nhà." : "Khoảng 2 giờ. Chán là đúng: nếu chưa chán, bạn chưa đọc đủ.",
  required: true,
});

const checkin = (day: number): Task => ({
  id: `d${day}-checkin`,
  type: "check",
  title: "Check-in cuối ngày với trainer",
  detail: "Xem lại ngày hôm nay, nhận phản hồi, việc cần luyện tối nay.",
  required: true,
});

const dials = (day: number, hours: number): Task => ({
  id: `d${day}-dials`,
  type: "dials",
  title: `Gọi lead cũ (L3) ${hours} giờ và ghi nhật ký`,
  detail: "Ghi số cuộc gọi, kết nối, hội thoại ≥3 phút, bước tiếp theo đã đặt. Mọi cuộc gọi phải có stage và ghi chú trong CRM.",
  required: true,
});

const RAW_DAYS: Day[] = [
  {
    day: 0,
    title: "Chuẩn bị",
    focus: "Đến ngày 1 đã biết phụ huynh nhìn thấy gì.",
    morning: "–",
    afternoon: "Tin nhắn chào mừng, gặp 1:1 với trainer, bài tập về nhà.",
    tasks: [
      { id: "d0-1on1", type: "check", title: "Gặp 1:1 với trainer", required: true },
      { id: "d0-materials", lessonAnchor: "0.5. Kịch bản và 3 cuộc gọi mẫu", type: "check", title: "Xem toàn bộ tài liệu phụ huynh nhận được (video, tin nhắn)", required: true },
      { id: "d0-gametape", lessonAnchor: "0.5. Kịch bản và 3 cuộc gọi mẫu", type: "check", title: "Nghe 3 cuộc gọi mẫu (game tape)", detail: "Ghi lại 1 điều EC nói làm phụ huynh mở lòng.", required: true },
      quiz(0),
    ],
  },
  {
    day: 1,
    title: "Quy trình & Intro",
    focus: "Hiểu vì sao làm theo cách này, cam kết với nó, và thuộc phần mở đầu.",
    morning: "Onboard chung: công ty và sản phẩm; HR & IT; playbook: quy trình bootcamp, thử việc, cổng ramp, 60 ngày; xem buổi BGH và buổi OB.",
    afternoon: "Chân dung phụ huynh; CRM và luật SLA; Intro: kịch bản tư vấn và xử lí từ chối sớm, nghe game tape; đọc kịch bản; 1:1 mock call.",
    tasks: [
      { id: "d1-onboard", lessonAnchor: "1.1. Onboard chung: công ty và sản phẩm (08:30)", type: "check", title: "Onboard chung: công ty, sản phẩm, HR & IT", required: true },
      { id: "d1-process", lessonAnchor: "1.3. Playbook: bootcamp, thử việc, cổng ramp, 60 ngày (10:00)", type: "check", title: "Playbook: quy trình bootcamp, thử việc, cổng ramp, cửa sổ 60 ngày", required: true },
      { id: "d1-agreement", type: "check", title: "Ký cam kết hiệu suất 60 ngày", required: true },
      { id: "d1-bgh-ob", lessonAnchor: "1.4. Xem buổi BGH và buổi OB (10:30–12:00)", type: "check", title: "Xem một buổi BGH và một buổi OB", detail: "Ghi lại 3 điều phụ huynh quan tâm nhất.", required: true },
      { id: "d1-profiles", lessonAnchor: "1.5. Chân dung phụ huynh (13:30)", type: "check", title: "Học chân dung phụ huynh", detail: "Top nhóm lead theo lớp của con, mục tiêu và nguồn lead.", required: true },
      { id: "d1-crm", lessonAnchor: "1.6. CRM và luật SLA (14:00)", type: "check", title: "CRM & luật SLA", detail: "L1 → L3 → L4 → L7 → L8; kho SLA: 30 phút, <3 cuộc gọi, L4 đứng yên 7 ngày, L7.1 24 giờ.", required: true },
      { id: "d1-intro", lessonAnchor: "1.7. Intro: kịch bản, từ chối sớm, game tape (14:30)", type: "check", title: "Học phần Intro: kịch bản mở đầu và xử lí từ chối sớm, nghe game tape", required: true },
      { id: "d1-ai", type: "practice", section: "intro", sessions: 1, title: "Luyện với phụ huynh AI: mở đầu", required: true },
      reads(1),
      { id: "d1-mock", lessonAnchor: "1.9. 1:1 mock call: Intro (17:00)", type: "check", title: "1:1 mock call: intro", required: true },
      quiz(1),
      checkin(1),
    ],
  },
  {
    day: 2,
    title: "Discovery – ngày nặng nhất",
    focus: "Nỗi đau chính là lời giới thiệu. Cuộc gọi thắng hay thua ở đây.",
    morning: "Huddle; discovery: hiện tại vs. mục tiêu, hỏi sâu, tóm tắt & xác nhận; game tape; shadowing; 1:1 mock call.",
    afternoon: "Luyện phụ huynh AI; role-play theo cặp (dễ → khó); shadowing; đọc kịch bản; role-play test #1.",
    tasks: [
      { id: "d2-learn", lessonAnchor: "3. Pulling teeth: mirroring và đào sâu bằng con số", type: "check", title: "Học phần discovery (khung → mẫu → làm lại → luyện → tóm tắt)", required: true },
      { id: "d2-gametape", lessonAnchor: "6. Game tape và shadowing discovery", type: "check", title: "Game tape: discovery", required: true },
      { id: "d2-shadow", lessonAnchor: "6. Game tape và shadowing discovery", type: "check", title: "Shadowing: nghe EC giỏi gọi thật", required: true },
      { id: "d2-ai", type: "practice", section: "discovery", sessions: 2, title: "Luyện với phụ huynh AI: khám phá", required: true },
      { id: "d2-pairs", lessonAnchor: "7. Luyện tập buổi chiều: AI parent, role-play theo cặp từ dễ đến khó, script rehearsal", type: "check", title: "Role-play theo cặp (dễ → khó)", required: true },
      reads(2),
      { id: "d2-rp1", lessonAnchor: "8. ROLE-PLAY TEST #1: mở đầu + discovery + đặt lịch", type: "test", testId: "rp1", title: "Role-play test #1 = kiểm tra trước khi gọi", detail: "Đạt thì ngày 3 được gọi thật. Trượt: thi lại 11:30 ngày 3.", required: true },
      quiz(2),
      checkin(2),
    ],
  },
  {
    day: 3,
    title: "Pitch & close + gọi thật lần đầu",
    focus: "Gần như thuộc lòng hoàn toàn. Chiều nay gọi phụ huynh thật.",
    morning: "Huddle; pitch & close; game tape; luyện phụ huynh AI; 1:1 mock call (thi lại test #1 nếu trượt).",
    afternoon: "Shadowing + khởi động; gọi lead cũ L3 2.5 giờ với vai setter: mở đầu, khám phá, đặt lịch tư vấn; game tape cuộc gọi của mình.",
    tasks: [
      { id: "d3-learn", lessonAnchor: "1. Bản đồ pitch: vấn đề, giải pháp, ai thực hiện, \"có giúp được không?\"", type: "check", title: "Học phần pitch & close", required: true },
      { id: "d3-gametape", lessonAnchor: "1. Bản đồ pitch: vấn đề, giải pháp, ai thực hiện, \"có giúp được không?\"", type: "check", title: "Game tape: pitch & close", required: true },
      { id: "d3-ai", type: "practice", section: "pitch", sessions: 2, title: "Luyện với phụ huynh AI: giới thiệu & chốt", required: true },
      { id: "d3-shadow", lessonAnchor: "5. Hướng dẫn gọi lead cũ (L3) trong vai setter + quy tắc gọi ngày 3", type: "check", title: "Shadowing + khởi động trước khi gọi", required: true },
      dials(3, 2.5),
      { id: "d3-owncalls", lessonAnchor: "6. Game tape cuộc gọi của mình (16:30) và check-in (17:30)", type: "check", title: "Game tape: nghe lại cuộc gọi của chính bạn", required: true },
      reads(3),
      quiz(3),
      checkin(3),
    ],
  },
  {
    day: 4,
    title: "Full kịch bản dưới áp lực",
    focus: "Hỏi chốt nhiều lần mà không làm phụ huynh khó chịu.",
    morning: "Group mock call; close, 5 câu chốt chung, AAA; role-play phụ huynh khó; gọi lead cũ; role-play test #2.",
    afternoon: "Game tape 1 thắng 1 thua; shadowing; gọi lead cũ, tự chạy cả cuộc gọi; 1:1 mock call.",
    tasks: [
      { id: "d4-learn", lessonAnchor: "09:00 – Full kịch bản | close, 5 câu chốt chung, AAA", type: "check", title: "Học phần chốt: 5 câu chốt chung + AAA", required: true },
      { id: "d4-ai", type: "practice", section: "full", sessions: 2, title: "Luyện với phụ huynh AI khó: cả cuộc gọi", required: true },
      { id: "d4-rp2", lessonAnchor: "11:30 – ROLE-PLAY TEST #2 (full call)", type: "test", testId: "rp2", title: "Role-play test #2: cả cuộc gọi", required: true },
      dials(4, 3.5),
      { id: "d4-gametape", lessonAnchor: "13:30 – Game tape: 1 won, 1 lost", type: "check", title: "Game tape: 1 cuộc thắng, 1 cuộc thua", required: true },
      reads(4),
      quiz(4),
      checkin(4),
    ],
  },
  {
    day: 5,
    title: "Xử lí từ chối & Tốt nghiệp",
    focus: "Không có phản đối nào làm bạn bất ngờ. Đạt cả 9 tiêu chí → lead mới từ ngày 6.",
    morning: "Group mock call; top 5 phản đối; role-play phụ huynh khó; luyện phụ huynh AI; gọi lead cũ; nộp 2 cuộc gọi đã ghi âm.",
    afternoon: "Game tape; gọi lead cũ; 15:30 tốt nghiệp (2 role-play + review 2 cuộc gọi thật); kết quả 1:1; shout-out cả team.",
    tasks: [
      { id: "d5-learn", lessonAnchor: "09:00 – Xử lí từ chối | top 5 phản đối", type: "check", title: "Học phần xử lí từ chối: top 5 phản đối", required: true },
      { id: "d5-ai", type: "practice", section: "objections", sessions: 2, title: "Luyện với phụ huynh AI: phản đối", required: true },
      dials(5, 2.5),
      { id: "d5-calls", lessonAnchor: "11:30 – Script rehearsal + nộp 2 cuộc gọi thật", type: "submission", title: "Nộp 2 cuộc gọi thật đã ghi âm cho tốt nghiệp", detail: "Trước 12:00. Dán link ghi âm (CRM hoặc Drive).", required: true },
      reads(5),
      quiz(5),
      { id: "d5-grad", lessonAnchor: "15:30–16:30 – TỐT NGHIỆP", type: "test", testId: "grad", title: "Tốt nghiệp: phiếu chấm 9 tiêu chí", detail: `15:30–16:30. Trượt: ${RETAKE_TEXT}.`, required: true },
    ],
  },
];

// Every task that used to be a tick box now needs a written result.
type ReportSpec = Pick<Task, "prompt" | "minChars" | "link" | "linkLabel">;
const CHECKIN: ReportSpec = {
  prompt: "Báo cáo cuối ngày: việc đã đạt / chưa đạt (và lý do), khó khăn gặp phải, điều trainer nhắc bạn luyện, và bước tiếp theo cho ngày mai.",
  minChars: 120,
};
export const REPORTS: Record<string, ReportSpec> = {
  "d0-1on1": { prompt: "Mục tiêu của bạn trong 60 ngày tới là gì? Trainer dặn bạn điều gì quan trọng nhất?", minChars: 80 },
  "d0-materials": { prompt: "Tóm tắt 3–5 ý: phụ huynh nhận được gì trước cuộc tư vấn, và điều gì khiến họ quan tâm nhất?", minChars: 150 },
  "d0-gametape": { prompt: "Với mỗi cuộc gọi mẫu: trích nguyên văn 1 câu EC nói khiến phụ huynh mở lòng, và vì sao câu đó hiệu quả.", minChars: 200 },
  "d1-onboard": { prompt: "3 điều bạn rút ra về TeenCare và sản phẩm: các gói, quyền lợi, và giá trị thật sự mà phụ huynh mua.", minChars: 150 },
  "d1-process": { prompt: "Viết lại bằng lời của bạn: các cổng của bootcamp, các cổng ramp, và điều gì xảy ra nếu không đạt trong 60 ngày.", minChars: 120 },
  "d1-agreement": { prompt: "Xác nhận bạn đã đọc và ký cam kết hiệu suất 60 ngày.", minChars: 10, link: "required", linkLabel: "Link ảnh/scan bản cam kết đã ký" },
  "d1-bgh-ob": { prompt: "3 điều phụ huynh quan tâm nhất trong buổi BGH/OB; 1 câu mentor nói khiến phụ huynh tin tưởng (nguyên văn); 1 điều bạn sẽ dùng trong cuộc gọi của mình.", minChars: 200 },
  "d1-profiles": { prompt: "Chân dung \"Mẹ TeenCare\": 3 nỗi đau cảm xúc, 3 câu phụ huynh hay nói, và cách bạn sẽ đáp lại một trong các câu đó.", minChars: 200 },
  "d1-crm": { prompt: "Ghi lại: các stage L1 → L8, 4 luật kho SLA, thời hạn ghi log sau mỗi cuộc gọi, và báo cáo checkout cuối ngày gồm những gì.", minChars: 150 },
  "d1-intro": { prompt: "Viết lại phần mở đầu từ trí nhớ (không nhìn kịch bản), rồi 2 cách xử lí từ chối sớm.", minChars: 200 },
  "d1-mock": { prompt: "Sau mock call: 1 điều bạn làm tốt, 1 điều trainer yêu cầu sửa (hành vi cụ thể), và bạn sẽ sửa thế nào.", minChars: 120 },
  "d2-learn": { prompt: "Viết lại từ trí nhớ: các câu hỏi khám phá theo thứ tự, 3 câu hỏi đào sâu, và câu tóm tắt – xác nhận mẫu.", minChars: 200 },
  "d2-gametape": { prompt: "Từ cuộc gọi mẫu: phụ huynh nói nỗi đau gì, EC đào sâu bằng câu nào (nguyên văn), và EC tóm tắt lại ra sao.", minChars: 150 },
  "d2-shadow": { prompt: "Cuộc gọi bạn nghe: tình huống của con, 1 câu EC dùng hay (nguyên văn), 1 chỗ phụ huynh phản đối và EC xử lí thế nào.", minChars: 150 },
  "d2-pairs": { prompt: "Role-play theo cặp: bạn đóng vai phụ huynh nào, bạn cùng cặp làm tốt / chưa tốt gì, và bạn học được điều gì.", minChars: 120 },
  "d3-learn": { prompt: "Sơ đồ phần giới thiệu & chốt: các ý chính theo thứ tự, câu báo giá, và câu hỏi chốt.", minChars: 200 },
  "d3-gametape": { prompt: "Một khoảnh khắc chốt thành công trong cuộc gọi mẫu: EC nói gì ngay trước và ngay sau khi báo giá?", minChars: 120 },
  "d3-shadow": { prompt: "Cuộc gọi bạn nghe trước ca gọi, và 2 mục tiêu cụ thể của bạn cho ca gọi chiều nay.", minChars: 100 },
  "d3-owncalls": { prompt: "Nghe lại 1 cuộc gọi của bạn: 1 điều làm tốt, 1 điều cần sửa (hành vi cụ thể), và câu bạn sẽ nói khác đi.", minChars: 120, link: "required", linkLabel: "Link ghi âm cuộc gọi" },
  "d4-learn": { prompt: "Viết 5 câu chốt chung bằng lời của bạn theo thứ tự, và 1 câu AAA mẫu (đồng ý – liên kết – hỏi).", minChars: 200 },
  "d4-gametape": { prompt: "1 cuộc thắng và 1 cuộc thua của bạn: vì sao thắng, vì sao thua, và điều bạn sẽ làm khác.", minChars: 150, link: "required", linkLabel: "Link ghi âm (dán cả 2 link, cách nhau bằng dấu cách)" },
  "d5-learn": { prompt: "Top 5 phản đối và câu trả lời của bạn cho từng cái, viết từ trí nhớ.", minChars: 300 },
};

export const DAYS: Day[] = RAW_DAYS.map((d) => ({
  ...d,
  tasks: d.tasks.map((t) =>
    t.type === "check" ? { ...t, type: "report" as const, ...(t.id.endsWith("-checkin") ? CHECKIN : (REPORTS[t.id] ?? { prompt: "Viết kết quả của việc này.", minChars: 80 })) } : t,
  ),
}));

export const ALL_TASKS = DAYS.flatMap((d) => d.tasks.map((t) => ({ ...t, day: d.day })));

// Post-bootcamp ramp gates (weeks 2–6). Targets are TBC in the doc; set them in .env.
export const RAMP = {
  gate1: {
    title: "Cổng 1 – Chất lượng tiếp cận",
    rule: "Giữ 1 tuần (5 ngày làm việc trong 7 ngày gần nhất): ≥10 hội thoại ≥3 phút/ngày, 0 lead mất vào kho SLA, ghi đủ mọi cuộc gọi",
    connectCap: 30,
    minConversations: 10,
    daysNeeded: 5,
  },
  gate2: {
    title: "Cổng 2 – Tư vấn → chốt",
    rule: "Giữ 1 tuần: tỉ lệ chốt L4.2 → L7.1 đạt mục tiêu (TBC)",
    connectCap: 40,
  },
};

// TeenCare's call script ("[07/08/2026] TeenCare - Kịch bản tư vấn", Ver 1 – Định vị Gia sư Tâm lý và KNS).
// Lines are quoted from the script; "Cô Huyền" is the sample EC: each rep uses their own name.
// Full script, guide and objection handling live in Google Docs (links in the lesson pack).
export const SCRIPT_SOURCE = "https://docs.google.com/document/d/16su07SS2BmOcX0s5ish8xXWOMcJ3zocRwQYOMmvPXeQ/edit";

export const SCRIPT: { section: Section; steps: string[] }[] = [
  {
    section: "intro",
    steps: [
      "“Alo mẹ X ạ.”",
      "“Cô Huyền ở chương trình gia sư tâm lý và kĩ năng sống TeenCare cho con mà mình có để lại thông tin vào… (đọc đúng thời gian đăng kí của lead, ví dụ: 8:21 sáng nay đó ạ).”",
      "“Nhưng đến bây giờ cô mới liên hệ được với mẹ do phụ huynh đang đăng kí hơi đông một chút nên mẹ thông cảm cho cô và nhà trường ạ.”",
      "“Cô gọi điện để trao đổi cùng mẹ về bạn nhà mình và hướng dẫn gia đình học ạ.”",
      "Lead cũ (L3): giữ câu giới thiệu, nói rõ phụ huynh đã để lại thông tin từ trước, rồi vào phần khám phá.",
    ],
  },
  {
    section: "discovery",
    steps: [
      "“Bạn nhà mình là đang học [Lớp 6], con là con gái hay con trai mẹ ha.” → “Con tên đầy đủ là gì để cô tiện gọi con trong quá trình trao đổi.”",
      "Hỏi dấu hiệu dậy thì theo giới tính và lớp của con (theo kịch bản), rồi hỏi vui: “Hì, thế con đã có người yêu đây chưa mẹ.”",
      "“Đợt này mình đăng ký cho con 1 chương trình tâm lý và kỹ năng sống như này thì là mình muốn cho con phát triển toàn diện… hay là gần đây mẹ thấy con có biểu hiện gì cụ thể mẹ muốn giải quyết cho con thay đổi ạ?”",
      "Ghi nhận bằng mirroring (lặp lại điều phụ huynh nói), rồi đào sâu: “Con … cụ thể như nào hả mẹ? Mẹ kể cô nghe một biểu hiện … gần đây đi?” → “Thế bạn ấy có những biểu hiện như này từ bao giờ, lâu chưa ạ?”",
      "“Mẹ có từng cảm thấy mình phải nhường con hay đang chiều con không?”",
      "“Về mặt thời điểm thì vì sao mẹ nghĩ bây giờ là thời điểm để trang bị tâm lý và kỹ năng sống cho con như thế này ạ?”",
      "“Ok ạ. Cô note lại đầy đủ ở đây và nắm được sơ bộ về con rồi. Bây giờ cô sẽ trao đổi với mẹ thông tin trong chương trình của con nhé.”",
    ],
  },
  {
    section: "pitch",
    steps: [
      "Giới thiệu TeenCare: gần 10 năm chuyên sâu giáo dục và tham vấn tâm lý cho tuổi dậy thì; gắn với điều mẹ vừa chia sẻ.",
      "“Thế mẹ đánh giá là về mặt hiểu biết và mức độ trưởng thành thì con nhà mình đã có đủ khả năng để tự biết tự đánh giá cái gì là tốt cho bản thân chưa?” → “Vậy là mẹ vẫn là người định hướng và quyết định cho con đúng không?”",
      "“Vì sao mẹ nghĩ là khi con có các thầy cô tâm lý và kỹ năng sống đồng hành thì sẽ phù hợp để [tên con] nhà mình có thể thay đổi và cải thiện?”",
      "Chương trình: 1 tuần 2 buổi (1 buổi tâm lý & kỹ năng sống, 1 buổi thể chất), nhóm 5–10 bạn, 60 phút; coaching tâm lý cá nhân 1:1 hằng tháng cho con và mẹ với mentor.",
      "Quy trình nhập học: test tầm soát WCA, xếp lớp và lộ trình cá nhân hoá; Zalo hỗ trợ; hộp quà chào mừng nhập học. [Kiểm tra trước khi dạy: tên chuyên gia và các thông tin truyền thông]",
      "“Những thông tin vừa rồi cô chia sẻ về chương trình là 1, cách nhà trường đồng hành là 2, mẹ đã nắm được cho [tên con] rồi đúng không?”",
      "Chốt lại mong muốn của mẹ, rồi: “Chương trình và cách tiếp cận như vậy, mẹ đã thấy phù hợp chưa?”",
    ],
  },
  {
    section: "close",
    steps: [
      "“Cô cũng báo mẹ luôn về chi phí nha để mình chọn gói học phù hợp cho con.”",
      "Báo giá gói Toàn diện / Cao cấp theo bảng giá hiện hành (teencare.co/banggia). [Kiểm tra bảng giá hiện hành: kịch bản có nhiều mức giá khác nhau]",
      "Nói giá xong thì im lặng, để mẹ nói trước.",
      "“Vầng, thế mình đăng ký cho con gói toàn diện hay gói cao cấp để thầy cô hỗ trợ?”",
      "Lấy thông tin hồ sơ: ngày sinh, họ tên đầy đủ của con, size áo, địa chỉ; hướng dẫn chuyển khoản hoặc COD.",
      "“Thời gian tới nhà mình đồng hành cùng TeenCare, cô cũng cần mẹ hứa kiên trì đồng hành cùng con. Cô tin là mẹ làm được đúng không ạ?”",
    ],
  },
  {
    section: "objections",
    steps: [
      "Xử lí từ chối theo tài liệu “Xử lí từ chối” của TeenCare; giữa mỗi lần hỏi chốt: đồng ý – liên kết – hỏi (AAA).",
      "Sau 2 vòng xử lí mà mẹ vẫn muốn “gửi zalo cho chị suy nghĩ thêm” (không phải vì giá): “Vâng ok, cô cũng muốn mẹ tự tin với quyết định của mình…”, gửi tài liệu qua Zalo và nhắc thời hạn ưu đãi. [Kiểm tra trước khi dạy: thời hạn và mức ưu đãi]",
      "Không chốt được: đặt lịch gọi tiếp ngay trong cuộc gọi, đưa 2 khung giờ cụ thể.",
    ],
  },
];
