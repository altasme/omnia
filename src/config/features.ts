// UPGRADE SEAM (spec section 8). Flipping a switch is not enough on its own: each one also needs its backend (docs/BACKEND_READINESS.md).
export const FEATURES = {
  catalogSource: "static", // VISTA: "database"
  cms: false, // VISTA: admin
  news: false, // VISTA: news and announcements
  commerce: true, // ON: bag and order-by-message checkout. No payment, no server, no stored personal data.
  accounts: false, // separate quote
} as const;
