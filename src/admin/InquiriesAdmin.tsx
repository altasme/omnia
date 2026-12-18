import { useEffect, useState } from "react";
import { Check, Inbox, Mail, Phone, RotateCcw, Search, Trash2 } from "lucide-react";
import { adm, fmtDate, type Inquiry } from "./adminApi";
import { Avatar, Badge, btnDanger, btnOutline, btnPrimary, Card, Empty, errText, Loading, Notice, PageHeader, useData } from "./ui";

const TABS = [{ id: "new", label: "New" }, { id: "contacted", label: "Contacted" }, { id: "", label: "All" }] as const;
const tone = (s: string) => (s === "new" ? "warn" : s === "contacted" ? "soft" : "neutral") as "warn" | "soft" | "neutral";
const label = (s: string) => (s === "new" ? "New" : s === "contacted" ? "Contacted" : "Closed");

export default function InquiriesAdmin() {
  const [status, setStatus] = useState<string>("new");
  const [q, setQ] = useState(""), [qd, setQd] = useState("");
  useEffect(() => { const t = setTimeout(() => setQd(q), 300); return () => clearTimeout(t); }, [q]);
  const { data, error, reload } = useData(() => adm<{ inquiries: Inquiry[] }>(`/inquiries?${new URLSearchParams({ ...(status && { status }), ...(qd && { q: qd }) })}`), [status, qd]);
  const { data: stats, reload: reloadStats } = useData(() => adm<{ inquiries: { new: number } }>("/stats"));
  const [err, setErr] = useState("");

  async function patch(id: string, body: Record<string, string>) {
    setErr("");
    try { await adm(`/inquiries/${id}`, { method: "PATCH", json: body }); reload(); reloadStats(); } catch (e) { setErr(errText(e)); }
  }
  async function remove(i: Inquiry) {
    if (!confirm(`Delete the inquiry from ${i.firstName}? This cannot be undone.`)) return;
    setErr("");
    try { await adm(`/inquiries/${i.id}`, { method: "DELETE" }); reload(); reloadStats(); } catch (e) { setErr(errText(e)); }
  }
  return (
    <div>
      <PageHeader title="Inquiries" desc="People who sent the contact form. Call or email them, then mark the inquiry as contacted." />
      <Card pad={false}>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-3 border-b border-silver px-3 pt-1 sm:px-4">
          <div className="-mb-px flex flex-wrap">
            {TABS.map((t) => (
              <button key={t.id} onClick={() => setStatus(t.id)} aria-pressed={status === t.id}
                className={`inline-flex min-h-10 items-center gap-2 border-b-2 px-4 text-sm font-medium transition-colors ${status === t.id ? "border-emerald text-emerald" : "border-transparent text-charcoal/75 hover:text-charcoal"}`}>
                {t.label}{t.id === "new" && stats && <span className={`tnum rounded-full px-2 py-0.5 text-xs ${status === "new" ? "bg-emerald text-white" : "bg-silver/70 text-charcoal/80"}`}>{stats.inquiries.new}</span>}
              </button>
            ))}
          </div>
          <label className="relative my-2 ml-auto w-full sm:w-72"><Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-charcoal/60" aria-hidden="true" />
            <input className="input !pl-9" type="search" placeholder="Search name, number, email or message" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search inquiries" /></label>
        </div>
        {(error || err) && <div className="p-4"><Notice kind="error">{error || err}</Notice></div>}
        {!data ? <div className="p-5"><Loading /></div> : data.inquiries.length === 0 ? (
          <Empty icon={Inbox} title={qd || status ? "No inquiries here" : "No inquiries yet"} body={status === "new" && !qd ? "You are all caught up. New inquiries from the contact page appear here." : "Try another tab or search term."} />
        ) : (
          <ul className="divide-y divide-silver">
            {data.inquiries.map((i) => (
              <li key={i.id} className="grid gap-4 px-5 py-4 md:grid-cols-[1fr_auto] md:items-center">
                <div className="flex min-w-0 items-start gap-3">
                  <Avatar name={i.firstName} size={40} />
                  <div className="min-w-0 space-y-1">
                    <p className="flex flex-wrap items-center gap-2"><span className="font-semibold">{i.firstName}</span><Badge tone={tone(i.status)} dot>{label(i.status)}</Badge></p>
                    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                      <a href={`tel:${i.phone.replace(/[^\d+]/g, "")}`} className="inline-flex items-center gap-1.5 text-emerald hover:underline"><Phone size={14} aria-hidden="true" />{i.phone}</a>
                      {i.email && <a href={`mailto:${i.email}`} className="inline-flex items-center gap-1.5 break-all text-emerald hover:underline"><Mail size={14} aria-hidden="true" />{i.email}</a>}
                    </p>
                    {i.message && <p className="whitespace-pre-wrap rounded-md border border-silver bg-off-white px-3 py-2 text-sm">{i.message}</p>}
                    <p className="text-xs text-charcoal/70">Received {fmtDate(i.createdAt)}{i.handledAt && i.handledBy ? ` · ${label(i.status)} ${fmtDate(i.handledAt)} by ${i.handledBy}` : ""}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 md:justify-end">
                  {i.status === "new" ? <button className={btnPrimary} onClick={() => patch(i.id, { status: "contacted" })}><Check size={16} /> Mark contacted</button>
                    : <button className={btnOutline} onClick={() => patch(i.id, { status: "new" })}><RotateCcw size={16} /> Reopen</button>}
                  <button className={btnDanger} aria-label={`Delete inquiry from ${i.firstName}`} onClick={() => remove(i)}><Trash2 size={16} /></button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
