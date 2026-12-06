import type { ReactNode } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { slugify } from "@/lib/slug";
import { ILLUSTRATIONS } from "@/components/illustrations";

const MARKER = /^\{\{illustration:([a-z0-9-]+)\}\}$/;

function text(children: ReactNode): string {
  if (typeof children === "string") return children;
  if (Array.isArray(children)) return children.map(text).join("");
  if (children && typeof children === "object" && "props" in children) return text((children as { props: { children?: ReactNode } }).props.children);
  return "";
}

function Illustration({ id }: { id: string }) {
  const entry = ILLUSTRATIONS[id];
  if (!entry) return null;
  const { Component, title } = entry;
  return (
    <figure className="lesson-figure">
      <Component />
      <figcaption>{title}</figcaption>
    </figure>
  );
}

export function Lesson({ markdown }: { markdown: string }) {
  return (
    <article className="lesson">
      <Markdown
        remarkPlugins={[remarkGfm]}
        components={{
          h2: ({ children }) => <h2 id={slugify(text(children))}>{children}</h2>,
          h3: ({ children }) => <h3 id={slugify(text(children))}>{children}</h3>,
          p: ({ children }) => {
            const m = MARKER.exec(text(children).trim());
            return m ? <Illustration id={m[1]} /> : <p>{children}</p>;
          },
          a: ({ href, children }) => (
            <a href={href} target="_blank" rel="noreferrer">
              {children}
            </a>
          ),
          table: ({ children }) => (
            <div className="lesson-table">
              <table>{children}</table>
            </div>
          ),
        }}
      >
        {markdown}
      </Markdown>
    </article>
  );
}
