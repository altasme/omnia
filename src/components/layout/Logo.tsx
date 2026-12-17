import { Link } from "react-router-dom";
import { ORG } from "../../data/content";
export function Logo({ size = 52, tone = "dark" }: { size?: number; tone?: "dark" | "light" }) {
  return (
    <Link to="/" className="inline-flex items-center gap-3" aria-label={`${ORG.name}, home`}>
      <img src="/images/brand/omnia-logo.webp" width={size} height={size} alt="" className={`shrink-0 rounded-full ${tone === "light" ? "bg-white" : ""}`} />
      <span className={`hidden text-[0.6875rem] font-semibold uppercase tracking-[0.32em] sm:inline ${tone === "dark" ? "text-forest" : "text-mint"}`}>Bio Wellness</span>
    </Link>
  );
}
