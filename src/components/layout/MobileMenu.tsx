import * as Dialog from "@radix-ui/react-dialog";
import { Menu, X } from "lucide-react";
import { NavLink } from "react-router-dom";
import { useState } from "react";
import { NAV } from "../../data/content";
import { Button } from "../ui/Button";
import { HeaderSearch } from "./HeaderSearch";

// Radix Dialog gives a focus trap, Escape to close, and scroll lock.
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger className="grid size-12 place-items-center rounded-brand text-emerald" aria-label="Open menu"><Menu size={26} strokeWidth={1.5} /></Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="overlay fixed inset-0 z-50 bg-emerald/40" />
        <Dialog.Content className="menu-in on-dark fixed inset-x-0 top-0 z-50 flex max-h-dvh flex-col overflow-y-auto bg-emerald px-5 pb-8 pt-3 text-white" aria-describedby={undefined}>
          <div className="flex items-center justify-between">
            <Dialog.Title className="font-display text-2xl text-mint">Menu</Dialog.Title>
            <Dialog.Close className="grid size-12 place-items-center rounded-brand text-white" aria-label="Close menu"><X size={26} strokeWidth={1.5} /></Dialog.Close>
          </div>
          <div className="mt-2" onSubmit={() => setOpen(false)}><HeaderSearch /></div>
          <nav aria-label="Mobile" className="mt-4 flex flex-col">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.to === "/"} onClick={() => setOpen(false)}
                className={({ isActive }) => `border-b border-white/15 py-4 font-display text-3xl ${isActive ? "text-mint" : "text-white"}`}>{n.label === "Products" ? "Shop" : n.label}</NavLink>
            ))}
          </nav>
          <Button to="/contact" variant="light" className="mt-8 w-full" onClick={() => setOpen(false)}>Contact us</Button>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
