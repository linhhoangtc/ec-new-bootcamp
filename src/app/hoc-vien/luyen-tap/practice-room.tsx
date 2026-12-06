"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";

type Feedback = { score: number; rows: { area: string; pass: boolean; comment: string }[]; oneFix: string; strength: string };

export function PracticeRoom({
  aiReady,
  personas,
  sections,
  initialSection,
  passScore,
}: {
  aiReady: boolean;
  personas: { id: string; name: string; summary: string }[];
  sections: { id: string; label: string }[];
  initialSection: string;
  passScore: number;
}) {
  const [setup, setSetup] = useState({ persona: personas[0].id, difficulty: "easy", section: initialSection });
  const [started, setStarted] = useState(0); // bump to start a fresh call

  if (!aiReady)
    return (
      <div className="card text-sm text-slate-600">
        Phụ huynh AI cần <code>AI_GATEWAY_API_KEY</code> trong <code>.env.local</code>. Trong lúc chờ, hãy luyện role-play theo cặp với bạn cùng khóa.
      </div>
    );

  return (
    <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
      <section className="card space-y-4">
        <div>
          <p className="label">Phần luyện</p>
          <select className="input" value={setup.section} onChange={(e) => setSetup({ ...setup, section: e.target.value })} disabled={started > 0}>
            {sections.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </div>
        <div>
          <p className="label">Phụ huynh</p>
          <div className="space-y-2">
            {personas.map((p) => (
              <label key={p.id} className={`block cursor-pointer rounded-lg border p-2 text-sm ${setup.persona === p.id ? "border-brand-500 bg-brand-50" : "border-slate-200"}`}>
                <input type="radio" className="sr-only" name="persona" checked={setup.persona === p.id} onChange={() => setSetup({ ...setup, persona: p.id })} disabled={started > 0} />
                <span className="font-semibold">{p.name}</span>
                <span className="block text-xs text-slate-500">{p.summary}</span>
              </label>
            ))}
          </div>
        </div>
        <div>
          <p className="label">Độ khó</p>
          <div className="flex gap-2">
            {[["easy", "Dễ"], ["hard", "Khó"]].map(([v, l]) => (
              <button key={v} type="button" className={setup.difficulty === v ? "btn-primary flex-1" : "btn-ghost flex-1"} onClick={() => setSetup({ ...setup, difficulty: v })} disabled={started > 0}>
                {l}
              </button>
            ))}
          </div>
        </div>
        {started === 0 && <button className="btn-primary w-full" onClick={() => setStarted(1)}>Bắt đầu cuộc gọi</button>}
      </section>
      {started > 0 ? (
        <Call key={started} setup={setup} passScore={passScore} personaName={personas.find((p) => p.id === setup.persona)!.name} onReset={() => setStarted(0)} />
      ) : (
        <section className="card flex items-center justify-center text-center text-slate-500">
          <p>Chọn phần luyện, phụ huynh và độ khó, rồi bấm &quot;Bắt đầu cuộc gọi&quot;. Bạn nói trước, như khi phụ huynh vừa nhấc máy.</p>
        </section>
      )}
    </div>
  );
}

function Call({ setup, personaName, passScore, onReset }: { setup: { persona: string; difficulty: string; section: string }; personaName: string; passScore: number; onReset: () => void }) {
  const router = useRouter();
  const [input, setInput] = useState("");
  const [scoring, setScoring] = useState(false);
  const [result, setResult] = useState<Feedback | { error: string } | null>(null);
  const transport = useMemo(() => new DefaultChatTransport({ api: "/api/practice", body: setup }), [setup]);
  const { messages, sendMessage, status, error } = useChat({ transport });

  const transcript = messages.map((m) => ({
    role: m.role === "user" ? ("ec" as const) : ("parent" as const),
    text: m.parts.map((p) => (p.type === "text" ? p.text : "")).join(""),
  }));

  async function score() {
    setScoring(true);
    const res = await fetch("/api/practice/score", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...setup, transcript }) });
    setResult(await res.json());
    setScoring(false);
    router.refresh();
  }

  return (
    <section className="card flex min-h-[480px] flex-col">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <p className="font-semibold">📞 Đang gọi {personaName}</p>
        <button className="btn-ghost px-3 py-1" onClick={onReset}>Cuộc gọi mới</button>
      </div>
      <div className="flex-1 space-y-2 overflow-y-auto py-3">
        {messages.length === 0 && <p className="text-sm text-slate-500">Phụ huynh vừa nhấc máy: &quot;Alo?&quot;</p>}
        {transcript.map((t, i) => (
          <div key={i} className={t.role === "ec" ? "text-right" : ""}>
            <span className="block text-[11px] text-slate-400">{t.role === "ec" ? "Bạn (EC)" : personaName}</span>
            <span className={`inline-block max-w-[85%] whitespace-pre-wrap rounded-xl px-3 py-2 text-left text-sm ${t.role === "ec" ? "bg-brand-100 text-brand-ink" : "bg-slate-100"}`}>{t.text}</span>
          </div>
        ))}
        {error && <p className="text-sm text-red-600">Không kết nối được phụ huynh AI. Thử lại.</p>}
      </div>
      {result ? (
        "error" in result ? (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{result.error}</p>
        ) : (
          <div className={`rounded-xl p-4 ${result.score >= passScore ? "bg-emerald-50" : "bg-amber-50"}`}>
            <p className="text-lg font-bold">{result.score}/10 {result.score >= passScore ? "· Đạt, đã tính vào việc hôm nay" : "· Chưa đạt, luyện lại"}</p>
            <p className="mt-2 text-sm"><b>Một điều cần sửa:</b> {result.oneFix}</p>
            <p className="mt-1 text-sm"><b>Làm tốt:</b> {result.strength}</p>
            <ul className="mt-3 space-y-1 text-sm">
              {result.rows.map((r, i) => (
                <li key={i}><span className={r.pass ? "text-emerald-700" : "text-red-600"}>{r.pass ? "✓" : "✗"}</span> <b>{r.area}:</b> {r.comment}</li>
              ))}
            </ul>
            <button className="btn-primary mt-3" onClick={onReset}>Luyện lại</button>
          </div>
        )
      ) : (
        <>
          <form
            className="flex gap-2 border-t border-slate-100 pt-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (!input.trim()) return;
              sendMessage({ text: input });
              setInput("");
            }}
          >
            <input className="input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Bạn nói gì với phụ huynh…" autoFocus />
            <button className="btn-primary" disabled={status !== "ready"}>Nói</button>
          </form>
          <button className="btn-ghost mt-2" onClick={score} disabled={scoring || transcript.filter((t) => t.role === "ec").length < 2 || status !== "ready"}>
            {scoring ? "Trainer AI đang chấm…" : "Kết thúc & chấm"}
          </button>
        </>
      )}
    </section>
  );
}
