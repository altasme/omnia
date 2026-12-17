// UPGRADE SEAM (spec section 8). CORE ships every switch off. Flipping a switch is not enough on its own:
// each one also needs its backend (docs/BACKEND_READINESS.md).
export const FEATURES = {
  catalogSource: "static", // VISTA: "database"
  cms: false, // VISTA: admin
  news: false, // VISTA: news and announcements
  commerce: false, // separate quote: cart, checkout
  accounts: false, // separate quote
} as const;
