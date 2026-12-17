import type { ReactNode } from "react";
export const Badge = ({ children, tone = "light" }: { children: ReactNode; tone?: "light" | "dark" }) => (
  <span className={`inline-block rounded-brand px-2.5 py-1 text-[0.6875rem] font-semibold uppercase tracking-[0.16em] ${tone === "light" ? "bg-pale-green text-forest" : "bg-emerald text-mint"}`}>{children}</span>
);
