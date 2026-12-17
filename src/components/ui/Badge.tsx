import type { ReactNode } from "react";
export const Badge = ({ children, tone = "light" }: { children: ReactNode; tone?: "light" | "dark" }) => (
  <span className={`inline-block rounded-brand px-2.5 py-1 text-xs font-semibold ${tone === "light" ? "bg-pale-green text-forest" : "bg-emerald text-white"}`}>{children}</span>
);
