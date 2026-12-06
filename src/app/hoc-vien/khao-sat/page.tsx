import { requireRole } from "@/lib/auth";
import { loadHire, computeProgress } from "@/lib/progress";
import { Header, HIRE_LINKS } from "@/components/header";
import { SurveyForm } from "@/components/hire-forms";
import { SURVEY_DAY } from "@/lib/curriculum";

export default async function SurveyPage() {
  const user = await requireRole("hire");
  const data = (await loadHire(user.id))!;
  const p = computeProgress(data);
  const available = p.status === "graduated" || p.calendarDay >= SURVEY_DAY;
  return (
    <>
      <Header user={user} links={HIRE_LINKS} />
      <main className="mx-auto max-w-2xl px-4 py-6">
        <div className="card">
          <h1 className="text-xl font-bold">Khảo sát ngày 6</h1>
          <p className="mt-1 text-sm text-slate-600">
            Trước khi bắt đầu hôm nay, mình muốn nghe phản hồi thật của bạn về bootcamp. Câu trả lời gửi riêng cho trainer, không ai trong nhóm thấy. Đừng bàn với nhau trước khi trả lời nhé.
          </p>
          <div className="mt-5">
            {available ? <SurveyForm answered={Boolean(data.survey)} /> : <p className="text-sm text-slate-500">Khảo sát mở vào ngày 6, ngày đầu tiên sau tốt nghiệp.</p>}
          </div>
        </div>
      </main>
    </>
  );
}
