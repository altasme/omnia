// UPGRADE SEAM (spec section 8). Flipping a switch is not enough on its own: each one also needs its backend (docs/BACKEND.md).
export const FEATURES = {
  catalogSource: "database", // ON: products come from the Worker API (D1). The eligibility filter runs server-side.
  cms: true, // ON: /admin edits text, photos, products, orders and delivery.
  news: false, // VISTA: news and announcements
  commerce: true, // ON: bag and order form. Orders are stored in D1. NO online payment: Omnia confirms the total and arranges payment.
  accounts: false, // separate quote
} as const;
