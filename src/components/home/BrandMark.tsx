import { Fragment, type ReactNode } from "react";

// Small brand marks in front of a name: Microsoft, Adobe, Apple (Mac) and Windows (PC).
// Decorative only (aria-hidden): the name always stays in the text.
const MARKS = {
  microsoft: (
    <svg viewBox="0 0 24 24" className="sl-mark">
      <path fill="#F25022" d="M0 0h11.4v11.4H0z" />
      <path fill="#7FBA00" d="M12.6 0H24v11.4H12.6z" />
      <path fill="#00A4EF" d="M0 12.6h11.4V24H0z" />
      <path fill="#FFB900" d="M12.6 12.6H24V24H12.6z" />
    </svg>
  ),
  adobe: (
    <svg viewBox="0 0 24 24" className="sl-mark">
      <path fill="#FA0F00" d="M13.966 22.624l-1.69-4.281H8.122l3.892-9.144 5.662 13.425zM8.884 1.376H0v21.248zm15.116 0h-8.884L24 22.624Z" />
    </svg>
  ),
  apple: (
    <svg viewBox="0 0 24 24" className="sl-mark">
      <path
        fill="currentColor"
        d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"
      />
    </svg>
  ),
  windows: (
    <svg viewBox="0 0 24 24" className="sl-mark">
      <path fill="#0078D4" d="M0 0h11.4v11.4H0zM12.6 0H24v11.4H12.6zM0 12.6h11.4V24H0zM12.6 12.6H24V24H12.6z" />
    </svg>
  ),
};

export type Brand = keyof typeof MARKS;

export default function BrandMark({ brand, className = "" }: { brand: Brand; className?: string }) {
  return (
    <span className={`sl ${className}`} aria-hidden>
      {MARKS[brand]}
    </span>
  );
}

const WORDS: Record<string, Brand> = { Microsoft: "microsoft", Adobe: "adobe", Mac: "apple", Windows: "windows", PC: "windows" };
const NAME = "Microsoft|Adobe|Mac|Windows|PC";
// a name, or two joined by und/oder/and/or ("Mac und Windows"), kept on one line together with their marks
const PATTERN = new RegExp(`\\b((?:${NAME})(?: (?:und|oder|and|or|&) (?:${NAME}))?)\\b`, "g");

const one = (word: string, key: number) => (
  <Fragment key={key}>
    <BrandMark brand={WORDS[word]} />
    {word}
  </Fragment>
);

/** A plain text with the brand's mark in front of every "Microsoft", "Adobe", "Mac", "Windows" and "PC". */
export function Marked({ children }: { children: string }): ReactNode {
  const parts = children.split(PATTERN);
  if (parts.length === 1) return children;
  return parts.map((p, i) => {
    if (i % 2 === 0) return <Fragment key={i}>{p}</Fragment>;
    const [first, join, second] = p.split(" ");
    return (
      <span key={i} className="whitespace-nowrap">
        {one(first, 0)}
        {second && ` ${join} `}
        {second && one(second, 1)}
      </span>
    );
  });
}
