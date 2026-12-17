import { Link, NavLink } from "react-router-dom";
import { Search } from "lucide-react";
import { NAV } from "../../data/content";
import { AccountSlot, BagSlot } from "../ui/Slots";
import { AnnouncementBar } from "./AnnouncementBar";
import { HeaderSearch } from "./HeaderSearch";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";

export function Navbar() {
  return (
    <>
      <AnnouncementBar />
      <header className="sticky top-0 z-40 border-b border-silver bg-white">
        <div className="container-x grid h-[76px] grid-cols-[auto_1fr_auto] items-center gap-3 lg:h-[84px] lg:grid-cols-[auto_auto_1fr_auto] lg:gap-10">
          <div className="lg:hidden"><MobileMenu /></div>
          <div className="justify-self-center lg:justify-self-start"><Logo size={60} /></div>
          <nav aria-label="Primary" className="hidden items-center gap-8 lg:flex">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.to === "/"}
                className={({ isActive }) => `relative py-2 text-[0.9375rem] font-medium transition-colors hover:text-forest after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-emerald after:transition-transform after:origin-left ${isActive ? "text-emerald after:scale-x-100" : "text-charcoal after:scale-x-0"}`}>
                {n.label === "Products" ? "Shop" : n.label}
              </NavLink>
            ))}
          </nav>
          <HeaderSearch className="hidden max-w-md justify-self-end lg:block lg:w-full" />
          <div className="flex items-center justify-self-end"><AccountSlot /><MobileSearchLink /><BagSlot /></div>
        </div>
      </header>
    </>
  );
}

function MobileSearchLink() {
  return <Link to="/products#search" aria-label="Search products" className="grid size-12 place-items-center text-emerald lg:hidden"><Search size={22} strokeWidth={1.6} /></Link>;
}
