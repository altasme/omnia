import { useEffect, useState } from "react";
import { Link, NavLink, Route, Routes, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { LogOut } from "lucide-react";
import { adm, STAGES } from "./adminApi";
import { btnPrimary, card, errText, Field, Notice, useData } from "./ui";
import { formatPHP } from "../lib/money";
import OrdersAdmin, { OrderDetail } from "./OrdersAdmin";
import ProductsAdmin, { ProductForm } from "./ProductsAdmin";
import DeliveryAdmin from "./DeliveryAdmin";
import WebsiteAdmin from "./WebsiteAdmin";

type Me = { admin: { username: string; role: string; mustChange: boolean }; preview: boolean };

export default function AdminApp() {
  const [mounted, setMounted] = useState(false);
  const [me, setMe] = useState<Me | null | undefined>(undefined); // undefined = loading, null = signed out
  useEffect(() => { setMounted(true); adm<Me | { admin: null }>("/me").then((m) => setMe(m.admin ? (m as Me) : null)).catch(() => setMe(null)); }, []);
  return (
    <div className="min-h-screen bg-off-white text-charcoal">
      <Helmet><title>Omnia admin</title><meta name="robots" content="noindex, nofollow" /></Helmet>
      {!mounted || me === undefined ? <p className="p-10" aria-live="polite">Loading...</p>
        : me === null ? <Login onDone={setMe} />
        : me.admin.mustChange ? <ForcedPassword me={me} onDone={() => adm<Me>("/me").then(setMe)} />
        : <Shell me={me} onOut={() => setMe(null)} />}
    </div>
  );
}

function Login({ onDone }: { onDone: (m: Me) => void }) {
  const [u, setU] = useState("admin"), [p, setP] = useState(""), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  async function go(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr("");
    try { await adm("/login", { method: "POST", json: { username: u, password: p } }); onDone(await adm<Me>("/me")); }
    catch (x) { setErr(errText(x)); setBusy(false); }
  }
  return (
    <main className="grid min-h-screen place-items-center px-4">
      <form onSubmit={go} className={`${card} w-full max-w-sm space-y-5`}>
        <h1 className="text-3xl">Omnia admin</h1>
        <Field label="Username"><input className="input" value={u} onChange={(e) => setU(e.target.value)} autoComplete="username" required /></Field>
        <Field label="Password"><input className="input" type="password" value={p} onChange={(e) => setP(e.target.value)} autoComplete="current-password" required /></Field>
        {err && <Notice kind="error">{err}</Notice>}
        <button className={`${btnPrimary} w-full`} disabled={busy}>{busy ? "Signing in..." : "Sign in"}</button>
      </form>
    </main>
  );
}

function PasswordForm({ onDone, forced }: { onDone: () => void; forced?: boolean }) {
  const [cur, setCur] = useState(""), [next, setNext] = useState(""), [again, setAgain] = useState(""), [err, setErr] = useState(""), [ok, setOk] = useState(false);
  async function go(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setOk(false);
    if (next !== again) return setErr("The new passwords do not match.");
    try { await adm("/password", { method: "POST", json: { current: cur, next } }); setOk(true); setCur(""); setNext(""); setAgain(""); onDone(); }
    catch (x) { setErr(errText(x)); }
  }
  return (
    <form onSubmit={go} className={`${card} w-full max-w-md space-y-5`}>
      {forced && <Notice>Choose a new password before you continue. The first password was temporary.</Notice>}
      <Field label="Current password"><input className="input" type="password" value={cur} onChange={(e) => setCur(e.target.value)} autoComplete="current-password" required /></Field>
      <Field label="New password" hint="At least 12 characters."><input className="input" type="password" value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" minLength={12} required /></Field>
      <Field label="Repeat new password"><input className="input" type="password" value={again} onChange={(e) => setAgain(e.target.value)} autoComplete="new-password" required /></Field>
      {err && <Notice kind="error">{err}</Notice>}{ok && <Notice kind="ok">Password changed.</Notice>}
      <button className={btnPrimary}>Change password</button>
    </form>
  );
}
function ForcedPassword({ onDone }: { me: Me; onDone: () => void }) {
  return <main className="grid min-h-screen place-items-center px-4"><div className="w-full max-w-md"><h1 className="mb-5 text-3xl">Set a new password</h1><PasswordForm forced onDone={onDone} /></div></main>;
}

const NAV = [{ to: "/admin", label: "Overview", end: true }, { to: "/admin/orders", label: "Orders" }, { to: "/admin/products", label: "Products" }, { to: "/admin/delivery", label: "Delivery" }, { to: "/admin/website", label: "Website" }, { to: "/admin/account", label: "Account" }];

function Shell({ me, onOut }: { me: Me; onOut: () => void }) {
  const nav = useNavigate();
  const link = ({ isActive }: { isActive: boolean }) => `flex min-h-11 items-center rounded-brand px-3 text-[0.9375rem] font-medium ${isActive ? "bg-emerald text-white" : "text-charcoal hover:bg-pale-green"}`;
  return (
    <div className="lg:grid lg:grid-cols-[230px_1fr]">
      <aside className="border-b border-silver bg-white p-4 lg:sticky lg:top-0 lg:h-screen lg:border-b-0 lg:border-r">
        <Link to="/admin" className="mb-4 block font-display text-2xl text-emerald">Omnia admin</Link>
        {me.preview && <p className="mb-3 rounded-brand bg-pale-green px-3 py-2 text-xs font-medium text-emerald">Preview mode: sample data allowed</p>}
        <nav aria-label="Admin" className="flex gap-1 overflow-x-auto lg:flex-col">{NAV.map((n) => <NavLink key={n.to} to={n.to} end={n.end} className={link}>{n.label}</NavLink>)}</nav>
        <div className="mt-4 hidden border-t border-silver pt-4 lg:block">
          <p className="mb-2 text-sm text-charcoal/80">Signed in as {me.admin.username}</p>
          <a href="/" className="mb-1 flex min-h-11 items-center text-sm font-medium text-forest underline underline-offset-4" target="_blank" rel="noreferrer">View website</a>
          <button className="flex min-h-11 items-center gap-2 text-sm font-medium text-forest" onClick={async () => { await adm("/logout", { method: "POST" }); onOut(); nav("/admin"); }}><LogOut size={16} /> Sign out</button>
        </div>
      </aside>
      <main className="min-w-0 p-4 md:p-8">
        <Routes>
          <Route index element={<Overview />} />
          <Route path="orders" element={<OrdersAdmin />} />
          <Route path="orders/:id" element={<OrderDetail />} />
          <Route path="products" element={<ProductsAdmin />} />
          <Route path="products/:id" element={<ProductForm preview={me.preview} />} />
          <Route path="delivery" element={<DeliveryAdmin />} />
          <Route path="website" element={<WebsiteAdmin />} />
          <Route path="account" element={<div><h1 className="mb-6 text-4xl">Account</h1><PasswordForm onDone={() => {}} /></div>} />
          <Route path="*" element={<Notice>Page not found.</Notice>} />
        </Routes>
      </main>
    </div>
  );
}

function Overview() {
  const { data, error } = useData(() => adm<{ orders: Record<string, number>; products: { total: number; live: number } }>("/stats"));
  const { data: recent } = useData(() => adm<{ orders: import("./adminApi").Order[] }>("/orders?status=processing"));
  return (
    <div className="space-y-8">
      <h1 className="text-4xl">Overview</h1>
      {error && <Notice kind="error">{error}</Notice>}
      {data && (
        <ul className="grid gap-4 sm:grid-cols-3">
          {STAGES.map((s) => <li key={s.id}><Link to={`/admin/orders?status=${s.id}`} className={`${card} block hover:border-emerald`}><span className="text-sm text-charcoal/80">{s.label}</span><span className="price block text-5xl">{data.orders[s.id] ?? 0}</span></Link></li>)}
          <li className="sm:col-span-3"><Link to="/admin/products" className={`${card} block hover:border-emerald`}>Products: <strong>{data.products.live}</strong> live of {data.products.total}</Link></li>
        </ul>
      )}
      <section>
        <h2 className="mb-3 text-2xl">Orders to process</h2>
        {!recent ? null : recent.orders.length === 0 ? <p className="text-charcoal/80">No orders waiting.</p> : (
          <ul className="divide-y divide-silver rounded-brand border border-silver bg-white">
            {recent.orders.slice(0, 8).map((o) => <li key={o.id}><Link to={`/admin/orders/${o.id}`} className="flex min-h-14 flex-wrap items-center justify-between gap-2 px-4 py-3 hover:bg-pale-green"><span className="font-medium">{o.number} <span className="font-normal text-charcoal/80">{o.customer.name}</span></span><span>{formatPHP(o.totalCentavos)}</span></Link></li>)}
          </ul>
        )}
      </section>
    </div>
  );
}
