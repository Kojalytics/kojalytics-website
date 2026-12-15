// A competitor's mark in the hero headline, crossed out with a pencil stroke (drawn in on load).
// Decorative only: the brand name stays in the headline as text.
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
};

export default function StruckLogo({ brand }: { brand: keyof typeof MARKS }) {
  return (
    <span className="sl" aria-hidden>
      {MARKS[brand]}
      <svg viewBox="0 0 40 40" className="sl-pencil" preserveAspectRatio="none">
        {/* two passes of a slightly wobbly graphite line, like a quick pencil strike */}
        <path className="sl-p1" d="M3 33.5 C 11 26, 17 21.5, 22 17.5 S 32 9.5, 37.5 5" />
        <path className="sl-p2" d="M4.5 35 C 12 28.5, 18.5 22.5, 23.5 19 S 33 11, 36.5 7.5" />
      </svg>
    </span>
  );
}
