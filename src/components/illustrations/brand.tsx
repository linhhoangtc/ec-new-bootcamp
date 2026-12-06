import type { ReactNode } from "react";

// TeenCare palette (amber + cream). Rules: one strong amber element per picture; text on amber or
// cream-deep is always #181818 (never white on amber); green/red only for small status marks.
// Text inherits the page font (Inter).
export const C = {
  amber: "#FFAC08", // primary accent
  amberLight: "#FFC75A", // secondary fills, label backgrounds
  cream: "#FFFAEF",
  creamDeep: "#FFE5B2", // highlighted blocks
  white: "#FFFFFF",
  border: "#E5E7EB",
  heading: "#181818",
  body: "#52525B",
  success: "#15803D",
  danger: "#B91C1C",
} as const;

/** Responsive 960-wide canvas. */
export function Frame({ height, label, children }: { height: number; label: string; children: ReactNode }) {
  return (
    <svg viewBox={`0 0 960 ${height}`} className="w-full h-auto" role="img" aria-label={label} xmlns="http://www.w3.org/2000/svg">
      <title>{label}</title>
      {children}
    </svg>
  );
}

/** CTA gradient, vertical #FFBD39 → #FFAC08. SVG ids are page-global, so each illustration passes its own id. */
export function BrandGradient({ id }: { id: string }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#FFBD39" />
      <stop offset="100%" stopColor={C.amber} />
    </linearGradient>
  );
}

/** Arrowhead marker; use with markerEnd={`url(#${id})`}. */
export function ArrowHead({ id, color = C.heading }: { id: string; color?: string }) {
  return (
    <marker id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0L10 5L0 10z" fill={color} />
    </marker>
  );
}

type TextProps = {
  x: number;
  y: number;
  size?: number;
  weight?: 400 | 500 | 600 | 700;
  fill?: string;
  anchor?: "start" | "middle" | "end";
  italic?: boolean;
  children: ReactNode;
};

/** One line of text: headings (weight ≥ 600) in #181818, body in #52525B unless a fill is given.
 *  Sizes are viewBox units; keep ≥ 14 so it stays legible at 672px wide. */
export function T({ x, y, size = 15, weight = 400, fill, anchor = "start", italic, children }: TextProps) {
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      fontWeight={weight}
      fill={fill ?? (weight >= 600 ? C.heading : C.body)}
      textAnchor={anchor}
      fontStyle={italic ? "italic" : undefined}
    >
      {children}
    </text>
  );
}

/** Several lines stacked downwards from (x, y). */
export function Lines({ lines, lineHeight = 20, ...rest }: Omit<TextProps, "children"> & { lines: string[]; lineHeight?: number }) {
  return (
    <>
      {lines.map((line, i) => (
        <T key={i} {...rest} y={rest.y + i * lineHeight}>
          {line}
        </T>
      ))}
    </>
  );
}

/** Rectangle with only the top corners rounded (card headers). */
export function roundedTop(x: number, y: number, w: number, h: number, r: number): string {
  return `M${x} ${y + h}V${y + r}a${r} ${r} 0 0 1 ${r} -${r}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}V${y + h}z`;
}

/** Rectangle with only the bottom corners rounded (card footers). */
export function roundedBottom(x: number, y: number, w: number, h: number, r: number): string {
  return `M${x} ${y}h${w}v${h - r}a${r} ${r} 0 0 1 -${r} ${r}h-${w - 2 * r}a${r} ${r} 0 0 1 -${r} -${r}z`;
}
