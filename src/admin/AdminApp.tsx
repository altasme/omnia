import { useContext, useEffect, useId, useRef, useState } from "react";
import { Link, NavLink, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import * as Dialog from "@radix-ui/react-dialog";
import type { LucideIcon } from "lucide-react";
import { ArrowUpRight, Check, CircleHelp, Wallet, ClipboardList, Inbox, ExternalLink, Eye, EyeOff, LayoutDashboard, ListChecks, LogOut, Menu, Package, PackageCheck, PanelsTopLeft, ShieldCheck, Truck, UserCog, X, Circle, Clock } from "lucide-react";
import { adm, dataCache, fmtDate, StatsCtx, stageLabel, type Stats } from "./adminApi";
import { Avatar, btnGhost, btnOutline, btnPrimary, Card, Empty, errText, Field, Loading, Notice, PageHeader, StageBadge, useData } from "./ui";
import { formatPHP } from "../lib/money";
import OrdersAdmin, { OrderDetail } from "./OrdersAdmin";
import ProductsAdmin, { ProductForm } from "./ProductsAdmin";
import DeliveryAdmin from "./DeliveryAdmin";
import WebsiteAdmin from "./WebsiteAdmin";
import InquiriesAdmin from "./InquiriesAdmin";
import FaqsAdmin from "./FaqsAdmin";
import PaymentsAdmin from "./PaymentsAdmin";

type Me = { admin: { username: string; role: string; mustChange: boolean }; preview: boolean };
type Dash = { recent: { id: string; number: string; status: import("./adminApi").Stage; createdAt: string; customer: { name: string }; totalCentavos: number }[]; setup: { delivery: boolean; payments: boolean; channel: boolean } };

export default function AdminApp() {
  const [mounted, setMounted] = useState(false);
  const [me, setMe] = useState<Me | null | undefined>(undefined); // undefined = loading, null = signed out
  useEffect(() => {
    setMounted(true);
    // The page shell starts this request before the app has downloaded (see scripts/postbuild.mjs), so it is usually already answered.
    const early = (window as unknown as { __omniaMe?: Promise<Me | { admin: null } | null> }).__omniaMe;
    (window as unknown as { __omniaMe?: unknown }).__omniaMe = undefined;
    (early ?? adm<Me | { admin: null }>("/me")).then((m) => setMe(m && m.admin ? (m as Me) : null)).catch(() => setMe(null));
  }, []);
  return (
    <div className="admin min-h-screen bg-off-white text-charcoal">
      <Helmet><title>Omnia Admin</title><meta name="robots" content="noindex, nofollow" /></Helmet>
      {!mounted || me === undefined ? <div className="grid min-h-screen place-items-center"><Loading rows={1} /></div>
        : me === null ? <Login onDone={setMe} />
        : me.admin.mustChange ? <ForcedPassword onDone={() => adm<Me>("/me").then(setMe)} />
        : <Shell me={me} onOut={() => setMe(null)} />}
    </div>
  );
}

/* ---------- Sign in ---------- */

function BrandPanel() {
  const points = [
    { Icon: ClipboardList, t: "Orders in one place", d: "Move each order from Processing to Shipped out to Completed." },
    { Icon: Package, t: "Products and prices", d: "Add, edit and price products. Only approved products go live." },
    { Icon: Truck, t: "Delivery by region", d: "Set providers, fees and coverage for every region." },
  ];
  return (
    <aside className="on-dark relative hidden overflow-hidden bg-emerald p-12 text-white lg:flex lg:flex-col lg:justify-between" aria-hidden="false">
      <div className="pointer-events-none absolute -right-32 -top-32 size-[28rem] rounded-full bg-forest/60" />
      <div className="pointer-events-none absolute -bottom-40 -left-24 size-[26rem] rounded-full bg-forest/40" />
      <div className="relative flex items-center gap-3">
        <img src="/images/brand/omnia-logo.webp" alt="" width="44" height="44" className="size-11 rounded-full bg-white" />
        <div><p className="text-lg font-semibold leading-tight">Omnia Bio Wellness</p><p className="text-sm text-mint">Admin console</p></div>
      </div>
      <div className="relative max-w-md">
        <h2 className="!text-[2rem] !font-semibold !leading-tight !text-white">Run your storefront with confidence.</h2>
        <ul className="mt-8 space-y-5">
          {points.map(({ Icon, t, d }) => (
            <li key={t} className="flex gap-4"><span className="grid size-10 shrink-0 place-items-center rounded-lg bg-white/10 text-mint"><Icon size={20} /></span><div><p className="font-semibold">{t}</p><p className="text-sm text-white/80">{d}</p></div></li>
          ))}
        </ul>
      </div>
      <p className="relative text-xs text-white/70">Private area for authorised staff only.</p>
    </aside>
  );
}

function AuthFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <BrandPanel />
      <main className="grid place-items-center px-5 py-10">
        <div className="w-full max-w-[26rem]">
          <div className="mb-8 flex items-center gap-3 lg:hidden"><img src="/images/brand/omnia-logo.webp" alt="" width="40" height="40" className="size-10 rounded-full" /><p className="font-semibold text-emerald">Omnia Admin</p></div>
          {children}
        </div>
      </main>
    </div>
  );
}

function PasswordInput({ value, onChange, autoComplete, minLength, label, hint }: { value: string; onChange: (v: string) => void; autoComplete: string; minLength?: number; label: string; hint?: string }) {
  const [show, setShow] = useState(false);
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="field-label">{label}</label>
      <span className="relative block">
        <input id={id} className="input !pr-11" type={show ? "text" : "password"} value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} minLength={minLength} required />
        <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-1 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-md text-charcoal/70 hover:text-emerald">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
      </span>
      {hint && <span className="mt-1 block text-xs text-charcoal/75">{hint}</span>}
    </div>
  );
}

function Login({ onDone }: { onDone: (m: Me) => void }) {
  const [u, setU] = useState("admin"), [p, setP] = useState(""), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  async function go(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr("");
    try { onDone(await adm<Me>("/login", { method: "POST", json: { username: u, password: p } })); }
    catch (x) { setErr(errText(x)); setBusy(false); }
  }
  return (
    <AuthFrame>
      <h1 className="!text-[1.75rem]">Sign in</h1>
      <p className="mt-1 text-sm text-charcoal/75">Welcome back. Sign in to manage orders, products and your website.</p>
      <form onSubmit={go} className="mt-8 space-y-5">
        <Field label="Username"><input className="input" value={u} onChange={(e) => setU(e.target.value)} autoComplete="username" required /></Field>
        <PasswordInput label="Password" value={p} onChange={setP} autoComplete="current-password" />
        {err && <Notice kind="error">{err}</Notice>}
        <button className={`${btnPrimary} w-full !min-h-11`} disabled={busy}>{busy ? "Signing in..." : "Sign in"}</button>
      </form>
    </AuthFrame>
  );
}

const MIN_PW = 12;
function PasswordForm({ onDone, forced }: { onDone: () => void; forced?: boolean }) {
  const [cur, setCur] = useState(""), [next, setNext] = useState(""), [again, setAgain] = useState(""), [err, setErr] = useState(""), [ok, setOk] = useState(false);
  const rules = [
    { ok: next.length >= MIN_PW, t: `At least ${MIN_PW} characters` },
    { ok: next !== "" && next === again, t: "Both new passwords match" },
    { ok: next !== "" && next !== cur, t: "Different from the current password" },
  ];
  async function go(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setOk(false);
    if (next !== again) return setErr("The new passwords do not match.");
    try { await adm("/password", { method: "POST", json: { current: cur, next } }); setOk(true); setCur(""); setNext(""); setAgain(""); onDone(); }
    catch (x) { setErr(errText(x)); }
  }
  return (
    <form onSubmit={go} className="space-y-5">
      <PasswordInput label={forced ? "Temporary password" : "Current password"} value={cur} onChange={setCur} autoComplete="current-password" />
      <PasswordInput label="New password" value={next} onChange={setNext} autoComplete="new-password" minLength={MIN_PW} />
      <PasswordInput label="Repeat new password" value={again} onChange={setAgain} autoComplete="new-password" />
      <ul className="space-y-1.5 text-sm" aria-label="Password requirements">
        {rules.map((r) => <li key={r.t} className={`flex items-center gap-2 ${r.ok ? "text-emerald" : "text-charcoal/70"}`}>{r.ok ? <Check size={16} /> : <Circle size={14} className="mx-px" />}{r.t}</li>)}
      </ul>
      {err && <Notice kind="error">{err}</Notice>}{ok && <Notice kind="ok">Password changed.</Notice>}
      <button className={`${btnPrimary} !min-h-11`} disabled={!rules.every((r) => r.ok)}>{forced ? "Save and continue" : "Change password"}</button>
    </form>
  );
}
function ForcedPassword({ onDone }: { onDone: () => void }) {
  return (
    <AuthFrame>
      <span className="mb-4 grid size-11 place-items-center rounded-full bg-pale-green text-forest"><ShieldCheck size={22} /></span>
      <h1 className="!text-[1.75rem]">Set a new password</h1>
      <p className="mb-8 mt-1 text-sm text-charcoal/75">This is your first sign in. The password you were given is temporary, so choose your own before you continue.</p>
      <PasswordForm forced onDone={onDone} />
    </AuthFrame>
  );
}

/* ---------- Shell ---------- */

const NAV_GROUPS = [
  { label: "Overview", items: [{ to: "/admin", label: "Dashboard", Icon: LayoutDashboard, end: true }] },
  { label: "Sales", items: [{ to: "/admin/orders", label: "Orders", Icon: ClipboardList, badge: "orders" }, { to: "/admin/inquiries", label: "Inquiries", Icon: Inbox, badge: "inquiries" }, { to: "/admin/products", label: "Products", Icon: Package }, { to: "/admin/delivery", label: "Delivery", Icon: Truck }, { to: "/admin/payments", label: "Payments", Icon: Wallet }] },
  { label: "Storefront", items: [{ to: "/admin/website", label: "Website", Icon: PanelsTopLeft }, { to: "/admin/faqs", label: "FAQs", Icon: CircleHelp }] },
  { label: "Settings", items: [{ to: "/admin/account", label: "Account", Icon: UserCog }] },
];
const CRUMB: Record<string, string> = { orders: "Orders", inquiries: "Inquiries", products: "Products", delivery: "Delivery", payments: "Payments", website: "Website", faqs: "FAQs", account: "Account" };

function Nav({ onNavigate }: { onNavigate?: () => void }) {
  const { stats } = useContext(StatsCtx);
  const counts: Record<string, number> = { orders: stats?.orders.pending ?? 0, inquiries: stats?.inquiries.new ?? 0 };
  return (
    <nav aria-label="Admin" className="space-y-6">
      {NAV_GROUPS.map((g) => (
        <div key={g.label}>
          <p className="mb-1.5 px-3 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-mint/70">{g.label}</p>
          <ul className="space-y-0.5">
            {g.items.map(({ to, label, Icon, ...rest }) => (
              <li key={to}>
                <NavLink to={to} end={"end" in rest ? rest.end : false} onClick={onNavigate}
                  className={({ isActive }) => `group relative flex min-h-10 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors ${isActive ? "bg-white/12 text-white" : "text-white/80 hover:bg-white/8 hover:text-white"}`}>
                  {({ isActive }) => (<>
                    <Icon size={18} className={isActive ? "text-mint" : "text-mint/80"} aria-hidden="true" /><span className="flex-1">{label}</span>
                    {"badge" in rest && (counts[rest.badge as string] ?? 0) > 0 && <span className="rounded-full bg-mint px-2 py-0.5 text-xs font-semibold text-emerald" aria-label={`${counts[rest.badge as string]} waiting`}>{counts[rest.badge as string]}</span>}
                  </>)}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function SideContent({ me, onOut, onNavigate }: { me: Me; onOut: () => void; onNavigate?: () => void }) {
  return (
    <div className="side on-dark flex h-full flex-col bg-emerald px-3 py-5 text-white">
      <Link to="/admin" onClick={onNavigate} className="mb-7 flex items-center gap-3 px-3">
        <img src="/images/brand/omnia-logo.webp" alt="" width="36" height="36" className="size-9 rounded-full bg-white" />
        <span className="leading-tight"><span className="block text-[0.9375rem] font-semibold">Omnia</span><span className="block text-xs text-mint">Admin console</span></span>
      </Link>
      <div className="min-h-0 flex-1 overflow-y-auto pb-4"><Nav onNavigate={onNavigate} /></div>
      <div className="mt-2 space-y-3 border-t border-white/15 pt-4">
        {me.preview && <p className="rounded-md bg-white/10 px-3 py-2 text-xs text-mint">Preview mode: sample data allowed</p>}
        <a href="/" target="_blank" rel="noreferrer" className="flex min-h-10 items-center gap-3 rounded-md px-3 text-sm font-medium text-white/80 hover:bg-white/8 hover:text-white"><ExternalLink size={18} className="text-mint/80" aria-hidden="true" /> View website</a>
        <div className="flex items-center gap-3 rounded-md bg-white/8 p-2.5">
          <Avatar name={me.admin.username} size={36} />
          <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{me.admin.username}</p><p className="text-xs capitalize text-mint">{me.admin.role}</p></div>
          <button className="grid size-9 place-items-center rounded-md text-white/80 hover:bg-white/10 hover:text-white" aria-label="Sign out" title="Sign out" onClick={onOut}><LogOut size={18} /></button>
        </div>
      </div>
    </div>
  );
}

function Shell({ me, onOut }: { me: Me; onOut: () => void }) {
  const nav = useNavigate();
  const loc = useLocation();
  const [open, setOpen] = useState(false);
  const { data: stats, reload } = useData(() => adm<Stats>("/stats"), [], "stats");
  // Counts refresh when something changed (any save empties the cache) or after 30 seconds, not on every click.
  const lastStats = useRef(Date.now());
  const first = useRef(true);
  useEffect(() => {
    setOpen(false);
    if (first.current) { first.current = false; return; }
    if (!dataCache.has("stats") || Date.now() - lastStats.current > 30_000) { lastStats.current = Date.now(); reload(); }
  }, [loc.pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  const seg = loc.pathname.replace(/^\/admin\/?/, "").split("/").filter(Boolean);
  async function signOut() { await adm("/logout", { method: "POST" }); onOut(); nav("/admin"); }

  return (
    <StatsCtx.Provider value={{ stats, reload }}>
      <div className="lg:grid lg:grid-cols-[256px_1fr]">
        <div className="hidden lg:sticky lg:top-0 lg:block lg:h-screen"><SideContent me={me} onOut={signOut} /></div>

        <div className="min-w-0">
          <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-silver bg-white px-4 md:px-8">
            <Dialog.Root open={open} onOpenChange={setOpen}>
              <Dialog.Trigger className="grid size-10 place-items-center rounded-md text-charcoal hover:bg-pale-green lg:hidden" aria-label="Open menu"><Menu size={22} /></Dialog.Trigger>
              <Dialog.Portal>
                <Dialog.Overlay className="overlay fixed inset-0 z-40 bg-charcoal/50" />
                <Dialog.Content className="drawer fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] shadow-xl" style={{ animationName: "none" }} aria-describedby={undefined}>
                  <Dialog.Title className="sr-only">Admin menu</Dialog.Title>
                  <SideContent me={me} onOut={signOut} onNavigate={() => setOpen(false)} />
                  <Dialog.Close className="absolute right-3 top-4 grid size-9 place-items-center rounded-md text-white/80 hover:bg-white/10" aria-label="Close menu"><X size={20} /></Dialog.Close>
                </Dialog.Content>
              </Dialog.Portal>
            </Dialog.Root>
            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-sm">
              <Link to="/admin" className="text-charcoal/70 hover:text-emerald">Admin</Link>
              {seg[0] && <><span className="text-charcoal/40" aria-hidden="true">/</span><span className={seg[1] ? "text-charcoal/70" : "font-medium text-charcoal"}>{CRUMB[seg[0]] ?? "Not found"}</span></>}
              {seg[1] && <><span className="text-charcoal/40" aria-hidden="true">/</span><span className="font-medium text-charcoal">{seg[0] === "orders" ? "Order" : seg[1] === "new" ? "New product" : "Details"}</span></>}
              {!seg[0] && <><span className="text-charcoal/40" aria-hidden="true">/</span><span className="font-medium text-charcoal">Dashboard</span></>}
            </nav>
            <div className="ml-auto hidden items-center gap-3 sm:flex">
              <a href="/" target="_blank" rel="noreferrer" className={btnGhost}>View website <ArrowUpRight size={16} aria-hidden="true" /></a>
              <span className="h-6 w-px bg-silver" aria-hidden="true" />
              <span className="flex items-center gap-2 text-sm font-medium"><Avatar name={me.admin.username} />{me.admin.username}</span>
            </div>
          </header>

          <main className="mx-auto w-full max-w-[1200px] px-4 py-6 md:px-8 md:py-8">
            <Routes>
              <Route index element={<Overview me={me} />} />
              <Route path="orders" element={<OrdersAdmin />} />
              <Route path="orders/:id" element={<OrderDetail />} />
              <Route path="inquiries" element={<InquiriesAdmin />} />
              <Route path="products" element={<ProductsAdmin />} />
              <Route path="products/:id" element={<ProductForm preview={me.preview} />} />
              <Route path="delivery" element={<DeliveryAdmin />} />
              <Route path="payments" element={<PaymentsAdmin />} />
              <Route path="website" element={<WebsiteAdmin />} />
              <Route path="faqs" element={<FaqsAdmin />} />
              <Route path="account" element={<Account me={me} />} />
              <Route path="*" element={<Notice kind="warn">That admin page does not exist. <Link to="/admin" className="font-semibold underline">Go to the dashboard</Link>.</Notice>} />
            </Routes>
          </main>
        </div>
      </div>
    </StatsCtx.Provider>
  );
}

function Account({ me }: { me: Me }) {
  return (
    <div className="max-w-2xl">
      <PageHeader title="Account" desc="Your sign in details and password." />
      <div className="space-y-6">
        <Card title="Profile">
          <div className="flex items-center gap-4"><Avatar name={me.admin.username} size={48} /><div><p className="font-semibold">{me.admin.username}</p><p className="text-sm capitalize text-charcoal/75">{me.admin.role}</p></div></div>
        </Card>
        <Card title="Change password" desc="Use at least 12 characters. You stay signed in on this device only; other sessions end.">
          <PasswordForm onDone={() => {}} />
        </Card>
      </div>
    </div>
  );
}

/* ---------- Dashboard ---------- */

function Stat({ to, label, value, Icon, hint }: { to: string; label: string; value: number | string; Icon: LucideIcon; hint?: string }) {
  return (
    <Link to={to} className="group block rounded-lg border border-silver bg-white p-5 shadow-[0_1px_2px_rgba(6,78,69,0.05)] transition hover:border-forest hover:shadow-md">
      <div className="flex items-center justify-between"><span className="text-sm font-medium text-charcoal/80">{label}</span><span className="grid size-9 place-items-center rounded-lg bg-pale-green text-forest"><Icon size={18} /></span></div>
      <p className="tnum mt-3 text-3xl font-semibold tracking-tight text-charcoal">{value}</p>
      {hint && <p className="mt-1 flex items-center gap-1 text-xs text-charcoal/70">{hint}<ArrowUpRight size={13} className="opacity-0 transition group-hover:opacity-100" aria-hidden="true" /></p>}
    </Link>
  );
}

function Overview({ me }: { me: Me }) {
  const { stats } = useContext(StatsCtx);
  const { data: dash } = useData(() => adm<Dash>("/dashboard"), [], "dashboard");
  const recent = dash ? { orders: dash.recent } : null;
  const hour = new Date().getHours();
  const hello = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const o = stats?.orders ?? {};
  const open = (o.pending ?? 0) + (o.processing ?? 0) + (o.shipped ?? 0);

  const steps = [
    { done: (stats?.products.live ?? 0) > 0, t: "Publish a product", d: "A product goes live when every approval check passes.", to: "/admin/products" },
    { done: dash?.setup.delivery ?? false, t: "Set up delivery", d: "Add a provider, then switch on regions and set fees.", to: "/admin/delivery" },
    { done: dash?.setup.payments ?? false, t: "Add a payment method", d: "GCash, Maya, bank transfer or cash on delivery.", to: "/admin/payments" },
    { done: dash?.setup.channel ?? false, t: "Add a contact channel", d: "Messenger, WhatsApp, phone or email for customers.", to: "/admin/website" },
  ];
  const doneCount = steps.filter((s) => s.done).length;

  return (
    <div className="space-y-6">
      <PageHeader title={`${hello}, ${me.admin.username}`} desc={stats ? [o.pending ? `${o.pending} order${o.pending === 1 ? "" : "s"} waiting to be confirmed.` : "No orders are waiting to be confirmed.", stats.inquiries.new ? `${stats.inquiries.new} new inquir${stats.inquiries.new === 1 ? "y" : "ies"}.` : ""].filter(Boolean).join(" ") : "Here is what is happening in your store."} />

      {!stats ? <Loading rows={1} /> : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <li><Stat to="/admin/orders?status=pending" label="To confirm" value={o.pending ?? 0} Icon={Clock} hint="Check the payment" /></li>
          <li><Stat to="/admin/orders?status=processing" label="Processing" value={o.processing ?? 0} Icon={PackageCheck} hint="Being prepared" /></li>
          <li><Stat to="/admin/orders?status=shipped" label="Shipped out" value={o.shipped ?? 0} Icon={Truck} hint="On the way to customers" /></li>
          <li><Stat to="/admin/orders?status=completed" label="Completed" value={o.completed ?? 0} Icon={PackageCheck} hint="Delivered" /></li>
          <li><Stat to="/admin/products" label="Live products" value={`${stats.products.live} / ${stats.products.total}`} Icon={Package} hint="Visible on the website" /></li>
        </ul>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Card title="Recent orders" desc={open ? `${open} open order${open === 1 ? "" : "s"}` : undefined} pad={false} actions={<Link to="/admin/orders" className={btnGhost}>View all <ArrowUpRight size={16} /></Link>}>
          {!recent ? <div className="p-5"><Loading rows={3} /></div> : recent.orders.length === 0 ? (
            <Empty icon={ClipboardList} title="No orders yet" body="New orders appear here the moment a customer places one." action={<Link to="/admin/products" className={btnOutline}>Check your products</Link>} />
          ) : (
            <ul className="divide-y divide-silver">
              {recent.orders.slice(0, 6).map((r) => (
                <li key={r.id}>
                  <Link to={`/admin/orders/${r.id}`} className="flex items-center gap-3 px-5 py-3.5 hover:bg-pale-green/60">
                    <Avatar name={r.customer.name} size={36} />
                    <span className="min-w-0 flex-1"><span className="block truncate font-medium">{r.customer.name}</span><span className="block truncate text-xs text-charcoal/70">{r.number} · {fmtDate(r.createdAt)}</span></span>
                    <span className="hidden sm:block"><StageBadge stage={r.status} label={stageLabel(r.status)} /></span>
                    <span className="tnum w-24 text-right font-semibold">{formatPHP(r.totalCentavos)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Store setup" desc={`${doneCount} of ${steps.length} done`} actions={<ListChecks size={18} className="text-forest" aria-hidden="true" />}>
          <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-silver" role="progressbar" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={doneCount} aria-label="Setup progress"><div className="h-full rounded-full bg-emerald transition-all" style={{ width: `${(doneCount / steps.length) * 100}%` }} /></div>
          <ul className="space-y-1">
            {steps.map((s) => (
              <li key={s.t}>
                <Link to={s.to} className="flex gap-3 rounded-md p-2.5 hover:bg-pale-green/60">
                  <span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full ${s.done ? "bg-emerald text-white" : "border border-[#8d9a97]"}`}>{s.done && <Check size={13} />}</span>
                  <span><span className={`block text-sm font-medium ${s.done ? "text-charcoal/60 line-through" : ""}`}>{s.t}</span><span className="block text-xs text-charcoal/70">{s.d}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[{ to: "/admin/products/new", t: "Add a product", d: "Create a listing with photos and price", Icon: Package }, { to: "/admin/delivery", t: "Delivery fees", d: "Providers, regions and prices", Icon: Truck }, { to: "/admin/website", t: "Edit website", d: "Text, photos and contact channels", Icon: PanelsTopLeft }].map(({ to, t, d, Icon }) => (
          <Link key={to} to={to} className="flex items-center gap-4 rounded-lg border border-silver bg-white p-4 transition hover:border-forest hover:shadow-md">
            <span className="grid size-10 place-items-center rounded-lg bg-emerald text-white"><Icon size={20} /></span><span><span className="block font-semibold">{t}</span><span className="block text-sm text-charcoal/75">{d}</span></span>
          </Link>
        ))}
      </div>
    </div>
  );
}
