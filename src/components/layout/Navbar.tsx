import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Search } from "lucide-react";
import { NAV } from "../../data/content";
import { Button } from "../ui/Button";
import { AccountSlot, BagSlot } from "../ui/Slots";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header className={`sticky top-0 z-40 bg-white/95 transition-shadow duration-300 ${scrolled ? "shadow-[0_1px_0_var(--color-silver)]" : ""}`}>
      <div className="container-x flex h-[72px] items-center justify-between gap-6 lg:h-[88px]">
        <Logo size={52} />
        <nav aria-label="Primary" className="hidden items-center gap-9 lg:flex">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.to === "/"}
              className={({ isActive }) => `relative py-2 text-[0.9375rem] font-medium text-charcoal transition-colors hover:text-forest after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-forest after:transition-transform ${isActive ? "text-emerald after:scale-x-100" : "after:scale-x-0 hover:after:scale-x-100"}`}>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          <AccountSlot />
          <BagSlot />
          <Link to="/products#search" aria-label="Search products" className="grid size-12 place-items-center text-emerald lg:hidden"><Search size={22} strokeWidth={1.5} /></Link>
          <div className="hidden lg:block"><Button to="/contact">CONTACT US</Button></div>
          <div className="lg:hidden"><MobileMenu /></div>
        </div>
      </div>
    </header>
  );
}
