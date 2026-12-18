import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, Globe, Mail, MessageCircle, MessagesSquare, Phone } from "lucide-react";
import { CONTACT_PAGE, ORG, SEO } from "../data/content";
import { getChannels } from "../lib/cta";
import { track } from "../lib/analytics";
import { api, ApiError } from "../lib/api";
import { Seo } from "../components/layout/Seo";
import { PageHeader } from "../components/sections/PageHeader";
import { Button } from "../components/ui/Button";
import type { ChannelId } from "../data/types";

// lucide has no brand marks, so Instagram is drawn here.
const InstagramIcon = ({ size = 20, strokeWidth = 1.5 }: { size?: number; strokeWidth?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
  </svg>
);
const ICONS: Record<ChannelId, (p: { size?: number; strokeWidth?: number }) => React.ReactNode> = { messenger: (p) => <MessageCircle {...p} />, whatsapp: (p) => <MessagesSquare {...p} />, phone: (p) => <Phone {...p} />, email: (p) => <Mail {...p} />, facebook: (p) => <Globe {...p} />, instagram: (p) => <InstagramIcon {...p} /> };
const EMPTY = { firstName: "", phone: "", email: "", message: "", hp: "" };

// Inquiry form: first name and contact number are required, email is optional. Stored for the admin to follow up.
function InquiryForm() {
  const [f, setF] = useState(EMPTY);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false), [error, setError] = useState(""), [done, setDone] = useState(false);
  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement>) => setF((s) => ({ ...s, [k]: e.target.value }));
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!f.firstName.trim()) return setError("Please enter your first name.");
    if (!f.phone.trim()) return setError("Please enter your contact number.");
    if (!consent) return setError("Please confirm that you agree to the Privacy Policy.");
    setBusy(true);
    try { await api("/api/inquiries", { method: "POST", json: { ...f, consent } }); track("inquiry_submit"); setDone(true); setF(EMPTY); setConsent(false); }
    catch (err) { setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again."); }
    finally { setBusy(false); }
  }
  if (done) {
    return (
      <div role="status" className="border border-emerald bg-pale-green p-8">
        <span className="grid size-11 place-items-center rounded-full bg-emerald text-white"><Check size={22} /></span>
        <p className="mt-4 font-display text-3xl text-emerald">{CONTACT_PAGE.success}</p>
        <button className="mt-6 text-sm font-semibold text-forest underline underline-offset-4" onClick={() => setDone(false)}>Send another inquiry</button>
      </div>
    );
  }
  return (
    <form onSubmit={submit} noValidate className="border border-silver bg-white p-6 md:p-8">
      <h2 className="text-3xl">{CONTACT_PAGE.formTitle}</h2>
      <p className="mt-2 text-charcoal/80">{CONTACT_PAGE.formIntro}</p>
      <div className="mt-6 space-y-5">
        <label className="block"><span className="field-label">First name <span aria-hidden="true">*</span></span>
          <input className="input" value={f.firstName} onChange={set("firstName")} autoComplete="given-name" maxLength={60} required aria-required="true" /></label>
        <label className="block"><span className="field-label">Contact number <span aria-hidden="true">*</span></span>
          <input className="input" type="tel" inputMode="tel" value={f.phone} onChange={set("phone")} autoComplete="tel" maxLength={24} placeholder="0917 123 4567" required aria-required="true" /></label>
        <label className="block"><span className="field-label">Email (optional)</span>
          <input className="input" type="email" value={f.email} onChange={set("email")} autoComplete="email" maxLength={120} /></label>
        <label className="block"><span className="field-label">Message (optional)</span>
          <textarea className="input py-3" rows={5} value={f.message} onChange={(e) => setF((s) => ({ ...s, message: e.target.value }))} maxLength={1000} placeholder="How can we help?" />
          <span className="mt-1 block text-sm text-charcoal/75">{f.message.length}/1000. Please do not include medical history or prescription details.</span></label>
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden"><label>Leave this empty<input tabIndex={-1} autoComplete="off" value={f.hp} onChange={set("hp")} /></label></div>
        <label className="flex items-start gap-3 text-sm"><input type="checkbox" className="mt-1 size-5 shrink-0" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          <span>I agree that Omnia may use these details to contact me, as described in the <Link to="/privacy" className="font-medium text-emerald underline underline-offset-4">Privacy Policy</Link>.</span></label>
        <div aria-live="polite">{error && <p role="alert" className="border border-[#8a1c1c] bg-[#fbeeee] p-3 text-[#6b1414]">{error}</p>}</div>
        <Button type="submit" disabled={busy} className="w-full sm:w-auto">{busy ? "Sending..." : "Send inquiry"}</Button>
      </div>
    </form>
  );
}

export function Component() {
  const channels = getChannels();
  return (
    <>
      <Seo {...SEO.pages.contact} path="/contact" />
      <PageHeader title={CONTACT_PAGE.title} trail={[{ label: "Contact" }]}>{CONTACT_PAGE.intro}</PageHeader>
      <section className="bg-white">
        <div className="container-x section grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7"><InquiryForm /></div>
          <aside className="lg:col-span-4 lg:col-start-9">
            {channels.length > 0 && (<>
              <h2 className="text-2xl">{CONTACT_PAGE.channelsTitle}</h2>
              <ul className="mt-5 grid gap-3">
                {channels.map((c) => { const icon = ICONS[c.id]; return (
                  <li key={c.id}><Button href={c.href} external={c.external} variant="outline" className="w-full justify-start" onClick={() => track("inquiry_click", { channel: c.id })}>{icon({ size: 20, strokeWidth: 1.5 })} {c.label}</Button></li>
                ); })}
              </ul>
            </>)}
            <div className={channels.length > 0 ? "mt-10 border-t border-emerald pt-6" : ""}>
              <h2 className="text-2xl">Please note</h2>
              <p className="mt-3 text-charcoal/85">Please do not send health details through any channel. For health concerns, speak with a licensed professional.</p>
              {ORG.address && <p className="mt-6 text-charcoal/85">{ORG.address}</p>}
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
