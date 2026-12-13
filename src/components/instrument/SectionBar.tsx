/**
 * The label bar that opens every section: the section's name with a blue dot on the left, a meta line on the right.
 * Place it as the first child of a `.rail` section. `index` is kept for the callers' order but no longer shown.
 */
export default function SectionBar({ label, meta }: { index?: string; label: string; meta?: string }) {
  return (
    <div className="section-bar">
      <p className="section-kicker">{label}</p>
      {meta && <p className="hud hidden text-right sm:block">{meta}</p>}
    </div>
  );
}
