import { Link, useLocation } from "react-router-dom";
import { ORG } from "../../data/content";
import { slotImage } from "../../data/runtime";
export function Logo({ size = 52, tone = "dark" }: { size?: number; tone?: "dark" | "light" }) {
  const { pathname } = useLocation();
  // Already on the home page: the link would do nothing, so scroll back to the top instead.
  const toTop = (e: React.MouseEvent) => {
    if (pathname !== "/" || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  return (
    <Link to="/" onClick={toTop} className="inline-flex items-center gap-3" aria-label={`${ORG.name}, home`}>
      <img src={slotImage("brand.logo", "/images/brand/omnia-logo.webp")} width={size} height={size} alt="" className={`shrink-0 rounded-full ${tone === "light" ? "bg-white" : ""}`} />
      <span className={`hidden text-sm font-semibold uppercase tracking-[0.24em] min-[420px]:inline ${tone === "dark" ? "text-forest" : "text-mint"}`}>Bio Wellness</span>
    </Link>
  );
}
