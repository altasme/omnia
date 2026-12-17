import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { CartProvider } from "../cart/CartProvider";
import { MiniBag } from "../cart/MiniBag";
import { Footer } from "./Footer";
import { FloatingMessenger } from "./FloatingMessenger";
import { Navbar } from "./Navbar";
import { PageTransition } from "./PageTransition";
import { loadContent } from "../../data/runtime";

export default function Layout() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" }); }, [pathname]);
  // Text and photos edited in /admin. Applied once after hydration; the page remounts only if something was edited.
  const [version, setVersion] = useState(0);
  useEffect(() => { let on = true; loadContent().then((changed) => { if (on && changed) setVersion(1); }); return () => { on = false; }; }, []);
  return (
    <CartProvider>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-brand focus:bg-emerald focus:px-4 focus:py-3 focus:text-white">Skip to content</a>
      <Navbar key={`n${version}`} />
      <main id="main" className="min-h-[60vh] pb-0"><PageTransition key={`p${version}`}><Outlet /></PageTransition></main>
      <Footer key={`f${version}`} />
      <FloatingMessenger />
      <MiniBag />
    </CartProvider>
  );
}
