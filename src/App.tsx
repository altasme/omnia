import type { RouteRecord } from "vite-react-ssg";
import Layout from "./components/layout/Layout";
import { getAllSlugs } from "./data/catalog";
import { Component as Home, loader as homeLoader } from "./pages/Home";
import { Component as About } from "./pages/About";
import { Component as Products, loader as productsLoader } from "./pages/Products";
import { Component as ProductPage, loader as productLoader } from "./pages/Product";
import { Component as FAQs } from "./pages/FAQs";
import { Component as Contact } from "./pages/Contact";
import { PrivacyPage, TermsPage } from "./pages/Policy";
import { Component as Cart } from "./pages/Cart";
import { Component as Checkout } from "./pages/Checkout";
import { Component as TrackOrder } from "./pages/TrackOrder";
import { Component as Payment } from "./pages/Payment";
import { Component as ThankYou } from "./pages/ThankYou";
import { Component as NotFound } from "./pages/NotFound";

// /cart, /checkout and /admin are enabled by project lead decision (HANDOVER section 9). Still NOT registered: /account/* /login /news/*.
export const routes: RouteRecord[] = [
  // /admin is rendered in the browser only (never prerendered): the Worker serves the app shell for every /admin address.
  { path: "/admin/*", lazy: () => import("./admin/AdminApp").then((m) => ({ Component: m.default })) },
  {
    path: "/",
    element: <Layout />,
    entry: "src/components/layout/Layout.tsx",
    children: [
      { index: true, Component: Home, loader: homeLoader },
      { path: "about", Component: About },
      { path: "products", Component: Products, loader: productsLoader },
      { path: "products/:slug", Component: ProductPage, loader: productLoader, getStaticPaths: async () => (await getAllSlugs()).map((s) => `products/${s}`) },
      { path: "cart", Component: Cart },
      { path: "checkout", Component: Checkout },
      { path: "payment", Component: Payment },
      { path: "thank-you", Component: ThankYou },
      { path: "track-order", Component: TrackOrder },
      { path: "faqs", Component: FAQs },
      { path: "contact", Component: Contact },
      { path: "privacy", Component: PrivacyPage },
      { path: "terms", Component: TermsPage },
      { path: "404", Component: NotFound }, // prerendered, then copied to dist/404.html by scripts/postbuild.mjs
      { path: "*", Component: NotFound },
    ],
  },
];
