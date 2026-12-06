import { requireRole } from "@/lib/auth";
import { loadHire } from "@/lib/progress";
import { aiConfigured } from "@/lib/ai";
import { PERSONAS } from "@/lib/personas";
import { SECTION_LABEL, PRACTICE_PASS_SCORE, type Section } from "@/lib/curriculum";
import { Header, HIRE_LINKS } from "@/components/header";
import { PracticeRoom } from "./practice-room";

export default async function PracticePage({ searchParams }: PageProps<"/hoc-vien/luyen-tap">) {
  const user = await requireRole("hire");
  const data = (await loadHire(user.id))!;
  const sp = await searchParams;
  const section = (typeof sp.section === "string" && sp.section in SECTION_LABEL ? sp.section : "intro") as Section;

  return (
    <>
      <Header user={user} links={HIRE_LINKS} />
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        <div>
          <h1 className="text-2xl font-bold">Luyện với phụ huynh AI</h1>
          <p className="text-slate-600">
            Gọi thử bao nhiêu lần cũng được. Bấm &quot;Kết thúc &amp; chấm&quot; để nhận điểm và đúng một điều cần sửa. Từ {PRACTICE_PASS_SCORE}/10 trở lên được tính vào việc của ngày.
          </p>
        </div>
        <PracticeRoom
          aiReady={aiConfigured()}
          personas={PERSONAS.map((p) => ({ id: p.id, name: p.name, summary: p.summary }))}
          sections={Object.entries(SECTION_LABEL).map(([id, label]) => ({ id, label }))}
          initialSection={section}
          passScore={PRACTICE_PASS_SCORE}
        />
        <section className="card">
          <h2 className="font-bold">Lịch sử luyện tập</h2>
          <table className="mt-2 w-full text-sm">
            <thead className="text-left text-xs uppercase text-slate-500">
              <tr><th className="py-1">Thời gian</th><th>Phần</th><th>Phụ huynh</th><th>Điểm</th><th>Một điều cần sửa</th></tr>
            </thead>
            <tbody>
              {data.practice.slice(0, 20).map((s) => (
                <tr key={s.id} className="border-t border-slate-100 align-top">
                  <td className="py-1.5 whitespace-nowrap">{s.createdAt.toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short", timeStyle: "short" })}</td>
                  <td>{SECTION_LABEL[s.section as Section] ?? s.section}</td>
                  <td>{PERSONAS.find((p) => p.id === s.persona)?.name ?? s.persona} · {s.difficulty === "hard" ? "khó" : "dễ"}</td>
                  <td className={`font-semibold ${s.score >= PRACTICE_PASS_SCORE ? "text-emerald-700" : "text-amber-700"}`}>{s.score}/10</td>
                  <td className="text-slate-600">{s.feedback.oneFix}</td>
                </tr>
              ))}
              {data.practice.length === 0 && <tr><td colSpan={5} className="py-2 text-slate-500">Chưa có phiên nào.</td></tr>}
            </tbody>
          </table>
        </section>
      </main>
    </>
  );
}
