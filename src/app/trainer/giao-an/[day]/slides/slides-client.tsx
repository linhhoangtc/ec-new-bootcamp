"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Lesson } from "@/components/lesson";

// TeenCare tokens: amber accent, cream title background, dark text (never white on amber).
const AMBER = "#FFAC08";
const CREAM = "#FFFAEF";
const HEADING = "#181818";
const BODY = "#52525B";
const CTA_GRADIENT = "linear-gradient(#FFBD39 0%, #FFAC08 100%)";
// A section longer than this is split into "(tiếp)" slides at paragraph/list boundaries.
const MAX_CHARS = 900;

// Lesson text is 15px on the normal page; on slides scale it up ~1.25× so the room can read it.
const SCALE =
  "[&_.lesson]:text-[19px] [&_.lesson]:leading-[1.6] [&_.lesson_h2]:text-[28px] [&_.lesson_h3]:text-[23px] [&_.lesson_h4]:text-[20px] [&_.lesson_table]:text-[17px] [&_.lesson_code]:text-[17px]";

export type Slide = { kind: "title" | "content"; kicker?: string; heading: string; body: string };

/** Title slide from the H1 (plus intro text), then one slide per ##/### section; long sections continue on "(tiếp)" slides. */
export function splitSlides(markdown: string, fallbackTitle: string): Slide[] {
  type Section = { level: 0 | 2 | 3; heading: string; lines: string[] };
  const sections: Section[] = [{ level: 0, heading: fallbackTitle, lines: [] }];
  let fenced = false;
  for (const line of markdown.replace(/\r\n/g, "\n").split("\n")) {
    if (/^```/.test(line)) fenced = !fenced;
    if (!fenced) {
      const h1 = /^#\s+(.+)$/.exec(line);
      if (h1 && sections.length === 1 && sections[0].lines.every((l) => !l.trim())) {
        sections[0].heading = h1[1].trim();
        continue;
      }
      const h = /^(##|###)\s+(.+)$/.exec(line);
      if (h) {
        sections.push({ level: h[1].length as 2 | 3, heading: h[2].trim(), lines: [] });
        continue;
      }
    }
    sections[sections.length - 1].lines.push(line);
  }

  const [intro, ...rest] = sections;
  const slides: Slide[] = [{ kind: "title", heading: intro.heading, body: intro.lines.join("\n").trim() }];
  let parent: string | undefined;
  for (const s of rest) {
    const body = s.lines.join("\n").trim();
    if (s.level === 2) {
      parent = s.heading;
      // A ## with no text of its own (e.g. "Bài học") only labels its ### children.
      if (!body) continue;
    }
    const kicker = s.level === 3 ? parent : undefined;
    chunk(body, MAX_CHARS).forEach((part, i) => {
      slides.push({ kind: "content", kicker, heading: i === 0 ? s.heading : `${s.heading} (tiếp)`, body: part });
    });
  }
  return slides;
}

// Blocks (paragraph, list, table, quote) are separated by blank lines; a block is never split.
function chunk(body: string, max: number): string[] {
  if (body.length <= max) return [body];
  const out: string[] = [];
  let cur = "";
  for (const block of body.split(/\n\s*\n/)) {
    if (cur && cur.length + block.length + 2 > max) {
      out.push(cur);
      cur = block;
    } else {
      cur = cur ? `${cur}\n\n${block}` : block;
    }
  }
  if (cur) out.push(cur);
  return out;
}

export function SlidesClient({ markdown, title, day }: { markdown: string; title: string; day: string }) {
  const slides = useMemo(() => splitSlides(markdown, title), [markdown, title]);
  const n = slides.length;
  const [index, setIndex] = useState(0);
  const i = Math.min(index, n - 1);
  const slide = slides[i];
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      switch (e.key) {
        case "ArrowRight":
        case "PageDown":
        case " ":
          e.preventDefault();
          setIndex((v) => Math.min(v + 1, n - 1));
          break;
        case "ArrowLeft":
        case "PageUp":
          e.preventDefault();
          setIndex((v) => Math.max(v - 1, 0));
          break;
        case "Home":
          setIndex(0);
          break;
        case "End":
          setIndex(n - 1);
          break;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [n]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [i]);

  const prev = () => setIndex((v) => Math.max(v - 1, 0));
  const next = () => setIndex((v) => Math.min(v + 1, n - 1));
  // Brand buttons: pill shape; secondary = cream with amber border, primary = CTA gradient with dark text.
  const secondary =
    "rounded-full border border-[#FFAC08] bg-[#FFF9EF] px-4 py-1.5 font-semibold text-[#181818] hover:bg-[#FFE5B2] disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="flex h-screen flex-col bg-white" style={{ color: HEADING }}>
      <div ref={scroller} className="flex-1 overflow-y-auto">
        {slide.kind === "title" ? (
          <section className="flex min-h-full flex-col" style={{ background: CREAM }}>
            <div className="mx-auto flex w-full max-w-[1100px] flex-1 flex-col p-12">
              {/* eslint-disable-next-line @next/next/no-img-element -- static brand SVG served from /public, nothing to optimise */}
              <img src="/brand/logo.svg" alt="TeenCare" style={{ height: 26, width: "auto" }} className="self-start" />
              <div className="my-auto py-10">
                <div className="h-1.5 w-20 rounded-full" style={{ background: AMBER }} />
                <p className="mt-5 text-base font-semibold uppercase tracking-[0.18em]" style={{ color: BODY }}>
                  Giáo án Bootcamp EC New · {title}
                </p>
                <h1 className="mt-3 text-5xl font-semibold leading-tight tracking-[-0.02em] md:text-6xl">{slide.heading}</h1>
                {slide.body && (
                  <div className={`mt-8 max-w-4xl ${SCALE} [&_.lesson]:text-[#52525B] [&_.lesson_a]:text-[#181818]`}>
                    <Lesson markdown={slide.body} />
                  </div>
                )}
                <p className="mt-10 text-base" style={{ color: BODY }}>
                  Nhấn → hoặc Space để bắt đầu · {n} slide
                </p>
              </div>
            </div>
          </section>
        ) : (
          <section className="min-h-full">
            <div className="h-1.5" style={{ background: AMBER }} />
            <div className="mx-auto w-full max-w-[1100px] p-12">
              {slide.kicker && (
                <p className="text-sm font-semibold uppercase tracking-wide" style={{ color: BODY }}>
                  {slide.kicker}
                </p>
              )}
              <h2 className="mt-1 text-4xl font-semibold leading-tight tracking-[-0.02em]">{slide.heading}</h2>
              <div className={`mt-6 ${SCALE}`}>
                <Lesson markdown={slide.body} />
              </div>
            </div>
          </section>
        )}
      </div>

      <footer className="flex h-14 shrink-0 items-center justify-between border-t border-[#E5E7EB] bg-white px-5 text-sm">
        <Link href={`/trainer/giao-an/${day}`} className={secondary}>
          Thoát
        </Link>
        <div className="flex items-center gap-3">
          <button type="button" onClick={prev} disabled={i === 0} className={secondary}>
            ‹ Trước
          </button>
          <span className="min-w-16 text-center tabular-nums" style={{ color: BODY }}>
            {i + 1} / {n}
          </span>
          <button
            type="button"
            onClick={next}
            disabled={i === n - 1}
            className="rounded-full px-4 py-1.5 font-semibold text-[#181818] disabled:cursor-not-allowed disabled:opacity-40"
            style={{ background: CTA_GRADIENT }}
          >
            Tiếp ›
          </button>
        </div>
        <span className="hidden text-xs sm:block" style={{ color: BODY }}>
          ← → hoặc Space
        </span>
      </footer>
    </div>
  );
}
