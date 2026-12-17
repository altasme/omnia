import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { CartProvider } from "../cart/CartProvider";
import { MiniBag } from "../cart/MiniBag";
import { Footer } from "./Footer";
import { FloatingMessenger } from "./FloatingMessenger";
import { Navbar } from "./Navbar";
import { PageTransition } from "./PageTransition";

export default function Layout() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" }); }, [pathname]);
  return (
    <CartProvider>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-brand focus:bg-emerald focus:px-4 focus:py-3 focus:text-white">Skip to content</a>
      <Navbar />
      <main id="main" className="min-h-[60vh] pb-0"><PageTransition><Outlet /></PageTransition></main>
      <Footer />
      <FloatingMessenger />
      <MiniBag />
    </CartProvider>
  );
}
