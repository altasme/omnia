import { Search } from "lucide-react";
import { useState, type KeyboardEvent } from "react";
import { useNavigate } from "react-router-dom";

// A search landmark that navigates client-side. It is deliberately not a <form>: the site submits nothing.
export function HeaderSearch({ className = "" }: { className?: string }) {
  const [q, setQ] = useState("");
  const nav = useNavigate();
  const go = () => nav(q.trim() ? `/products?q=${encodeURIComponent(q.trim())}` : "/products");
  const onKey = (e: KeyboardEvent) => { if (e.key === "Enter") { e.preventDefault(); go(); } };
  return (
    <div role="search" className={`relative ${className}`}>
      <label htmlFor="header-search" className="sr-only">Search products</label>
      <input id="header-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKey} placeholder="Search products" autoComplete="off" enterKeyHint="search" className="input pr-12" />
      <button type="button" onClick={go} aria-label="Search" className="absolute right-0 top-0 grid size-12 place-items-center text-emerald"><Search size={20} strokeWidth={1.6} /></button>
    </div>
  );
}
