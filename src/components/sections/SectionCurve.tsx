// Organic curve between sections. `color` is the NEXT section's ground, so the curve reads as that ground rising in.
export function SectionCurve({ color, flip = false, className = "" }: { color: string; flip?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 1440 90" preserveAspectRatio="none" className={`block h-12 w-full md:h-[90px] ${flip ? "rotate-180" : ""} ${className}`} aria-hidden="true" focusable="false">
      <path d="M0 90V52C180 8 360 0 560 28s380 62 560 36c130-19 230-46 320-60V90Z" fill={color} />
    </svg>
  );
}
