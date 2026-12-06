"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { finishTour } from "@/app/actions";

type Nudge = { level: "info" | "warn" | "urgent"; text: string };
type View = {
  greeting: string;
  nextAction: { title: string; why: string; href?: string } | null;
  nudges: Nudge[];
  showTour: boolean;
};

// Coach Mai wears the TeenCare mascot (brand asset, never redrawn).
function Avatar({ size = 44 }: { size?: number }) {
  {/* eslint-disable-next-line @next/next/no-img-element -- brand asset served as-is */}
  return <img src="/brand/fullmascot-89.webp" alt="" className="shrink-0 object-contain" style={{ width: size, height: size }} aria-hidden />;
}

export function CoachPanel({ view, tourSteps, aiReady }: { view: View; tourSteps: { title: string; body: string }[]; aiReady: boolean }) {
  const [chatOpen, setChatOpen] = useState(false);
  return (
    <section className="rounded-[24px] border border-brand-100 bg-brand-100/60 p-6">
      {view.showTour && <Tour steps={tourSteps} />}
      <div className="flex gap-4">
        <Avatar />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">Coach Mai</p>
          <p className="mt-0.5 text-lg font-semibold">{view.greeting}</p>
          {view.nextAction && (
            <div className="mt-3 rounded-2xl bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Việc tiếp theo</p>
              <p className="mt-1 font-semibold">{view.nextAction.title}</p>
              <p className="mt-1 text-sm text-slate-600">{view.nextAction.why}</p>
              {view.nextAction.href && (
                <Link href={view.nextAction.href} className="btn-primary mt-3">
                  Làm ngay →
                </Link>
              )}
            </div>
          )}
          {view.nudges.length > 0 && (
            <ul className="mt-3 space-y-2">
              {view.nudges.map((n, i) => (
                <li
                  key={i}
                  className={`rounded-lg px-3 py-2 text-sm ${
                    n.level === "urgent" ? "bg-red-50 text-red-800" : n.level === "warn" ? "bg-amber-50 text-amber-900" : "bg-white text-slate-700"
                  }`}
                >
                  {n.text}
                </li>
              ))}
            </ul>
          )}
          <button className="mt-3 text-sm font-semibold text-brand-700 hover:underline" onClick={() => setChatOpen((v) => !v)}>
            {chatOpen ? "Đóng chat" : "Hỏi Coach Mai →"}
          </button>
          {chatOpen && <CoachChat aiReady={aiReady} />}
        </div>
      </div>
    </section>
  );
}

function CoachChat({ aiReady }: { aiReady: boolean }) {
  const [input, setInput] = useState("");
  const { messages, sendMessage, status, error } = useChat({ transport: new DefaultChatTransport({ api: "/api/coach" }) });
  if (!aiReady)
    return <p className="mt-3 rounded-lg bg-white p-3 text-sm text-slate-600">Chat với Coach Mai cần AI_GATEWAY_API_KEY trong .env.local. Gợi ý việc tiếp theo ở trên vẫn hoạt động.</p>;
  return (
    <div className="mt-3 rounded-2xl bg-white p-3">
      <div className="max-h-80 space-y-2 overflow-y-auto">
        {messages.length === 0 && <p className="text-sm text-slate-500">Hỏi mình bất cứ điều gì: cách xử lý một phản đối, vì sao trượt test, hôm nay nên ưu tiên gì…</p>}
        {messages.map((m) => (
          <div key={m.id} className={`text-sm ${m.role === "user" ? "text-right" : ""}`}>
            <span className={`inline-block max-w-[85%] whitespace-pre-wrap rounded-xl px-3 py-2 text-left ${m.role === "user" ? "bg-brand-100 text-brand-ink" : "bg-slate-100"}`}>
              {m.parts.map((p, i) => (p.type === "text" ? <span key={i}>{p.text}</span> : null))}
            </span>
          </div>
        ))}
        {error && <p className="text-sm text-red-600">Không gửi được. Thử lại sau.</p>}
      </div>
      <form
        className="mt-2 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!input.trim()) return;
          sendMessage({ text: input });
          setInput("");
        }}
      >
        <input className="input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Nhắn cho Coach Mai…" />
        <button className="btn-primary" disabled={status !== "ready"}>Gửi</button>
      </form>
    </div>
  );
}

function Tour({ steps }: { steps: { title: string; body: string }[] }) {
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(true);
  const [pending, start] = useTransition();
  if (!open) return null;
  const last = i === steps.length - 1;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-4 sm:items-center" role="dialog" aria-modal>
      <div className="w-full max-w-md rounded-[32px] bg-white p-7 shadow-xl">
        <div className="flex items-center gap-3">
          <Avatar size={52} />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">Coach Mai · {i + 1}/{steps.length}</p>
            <h2 className="text-lg font-bold">{steps[i].title}</h2>
          </div>
        </div>
        <p className="mt-4 text-slate-700">{steps[i].body}</p>
        <div className="mt-5 flex items-center gap-1">
          {steps.map((_, k) => (
            <span key={k} className={`h-1.5 flex-1 rounded-full ${k <= i ? "bg-brand-500" : "bg-slate-200"}`} />
          ))}
        </div>
        <div className="mt-5 flex justify-between">
          <button className="btn-ghost" disabled={i === 0} onClick={() => setI(i - 1)}>Quay lại</button>
          <button
            className="btn-primary"
            disabled={pending}
            onClick={() => {
              if (!last) return setI(i + 1);
              start(async () => {
                await finishTour();
                setOpen(false);
              });
            }}
          >
            {last ? "Bắt đầu ngày của mình" : "Tiếp"}
          </button>
        </div>
      </div>
    </div>
  );
}
