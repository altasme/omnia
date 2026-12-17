import { useMemo, useState } from "react";
import { Trash2, Upload } from "lucide-react";
import { adm, uploadPhoto } from "./adminApi";
import { Badge, btnDanger, btnOutline, btnPrimary, card, errText, Notice, useData } from "./ui";
import { editableFields, GROUP_LABEL } from "../lib/contentPaths";

type Content = { text: Record<string, string>; images: Record<string, string>; slots: string[] };
const SLOT_INFO: Record<string, { label: string; help: string; fallback: string }> = {
  "hero.photo": { label: "Home hero photo (wide)", help: "Replaces the animated glass on the home page. Landscape, at least 1920 px wide. Keep the left side light, the headline sits there.", fallback: "" },
  "hero.photoMobile": { label: "Home hero photo (phone)", help: "Optional portrait version for phones. If empty the wide photo is used.", fallback: "" },
  "header.art": { label: "About and Quality page banner", help: "Shown on the right of the About and Quality page headers on large screens.", fallback: "/images/hero/water-wide.webp" },
  "cta.background": { label: "Contact band background", help: "Behind the closing call to action. A dark green overlay is placed on top so the text stays readable.", fallback: "/images/hero/water-wide.webp" },
  "brand.logo": { label: "Logo", help: "Square or round logo shown in the header and footer. PNG or WebP with a transparent background works best.", fallback: "/images/brand/omnia-logo.webp" },
};

export default function WebsiteAdmin() {
  const [tab, setTab] = useState<"text" | "photos">("text");
  const { data, error, reload } = useData(() => adm<Content>("/content"));
  return (
    <div className="max-w-4xl space-y-6">
      <h1 className="text-4xl">Website</h1>
      <div className="flex gap-2" role="tablist">
        {(["text", "photos"] as const).map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`min-h-11 rounded-brand px-5 font-medium ${tab === t ? "bg-emerald text-white" : "border border-silver bg-white hover:border-emerald"}`}>{t === "text" ? "Text" : "Photos"}</button>)}
      </div>
      {error && <Notice kind="error">{error}</Notice>}
      {!data ? <p>Loading...</p> : tab === "text" ? <TextEditor data={data} onSaved={reload} /> : <PhotoEditor data={data} onSaved={reload} />}
      <p className="text-sm text-charcoal/75">Changes appear on the website within a few seconds. Products, prices, delivery fees and orders are managed in their own sections.</p>
    </div>
  );
}

function TextEditor({ data, onSaved }: { data: Content; onSaved: () => void }) {
  const fields = useMemo(() => editableFields(), []);
  const groups = [...new Set(fields.map((f) => f.group))];
  const [group, setGroup] = useState(groups.includes("HOME") ? "HOME" : groups[0]);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [err, setErr] = useState(""), [ok, setOk] = useState(""), [busy, setBusy] = useState(false);
  const current = (path: string, dflt: string) => draft[path] ?? data.text[path] ?? dflt;
  const dirty = Object.keys(draft).length;

  async function save(values: Record<string, string | null>, msg: string) {
    setBusy(true); setErr(""); setOk("");
    try { await adm("/content/text", { method: "PUT", json: { values } }); setOk(msg); setDraft({}); onSaved(); } catch (e) { setErr(errText(e)); } finally { setBusy(false); }
  }
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-3"><span className="field-label !mb-0">Section</span>
          <select className="input w-60" value={group} onChange={(e) => setGroup(e.target.value)}>{groups.map((g) => <option key={g} value={g}>{GROUP_LABEL[g] ?? g}</option>)}</select></label>
        <button className={`${btnPrimary} ml-auto`} disabled={busy || !dirty} onClick={() => save(Object.fromEntries(Object.entries(draft).map(([k, v]) => [k, v === fields.find((f) => f.path === k)?.value ? null : v])), "Saved.")}>{busy ? "Saving..." : `Save changes${dirty ? ` (${dirty})` : ""}`}</button>
      </div>
      {group === "CONTACT" && <Notice>These are your contact channels. Leave a channel empty to hide it everywhere. Phone as +639171234567, WhatsApp as digits only (639171234567), Messenger as your page username, Facebook as a full link, email as an address.</Notice>}
      {err && <Notice kind="error">{err}</Notice>}{ok && <Notice kind="ok">{ok}</Notice>}
      <ul className="space-y-4">
        {fields.filter((f) => f.group === group).map((f) => {
          const edited = f.path in data.text;
          return (
            <li key={f.path} className={card}>
              <div className="mb-2 flex flex-wrap items-center gap-2"><span className="field-label !mb-0">{f.label || GROUP_LABEL[f.group]}</span>{edited && <Badge tone="soft">Edited</Badge>}{f.path in draft && <Badge>Unsaved</Badge>}</div>
              {f.long || (current(f.path, f.value).length > 90) ? <textarea className="input py-3" rows={Math.min(8, Math.ceil(current(f.path, f.value).length / 70))} value={current(f.path, f.value)} maxLength={4000} onChange={(e) => setDraft({ ...draft, [f.path]: e.target.value })} aria-label={f.label} />
                : <input className="input" value={current(f.path, f.value)} maxLength={4000} onChange={(e) => setDraft({ ...draft, [f.path]: e.target.value })} aria-label={f.label} />}
              {edited && <button className="mt-2 inline-flex min-h-11 items-center text-sm font-medium text-forest underline underline-offset-4" onClick={() => save({ [f.path]: null }, "Restored the original text.")}>Restore original</button>}
              {!edited && f.value !== "" && <p className="mt-1 text-sm text-charcoal/60">Original text</p>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function PhotoEditor({ data, onSaved }: { data: Content; onSaved: () => void }) {
  const [err, setErr] = useState(""), [busy, setBusy] = useState("");
  const { data: lib, reload: reloadLib } = useData(() => adm<{ files: { url: string; size: number }[] }>("/media"));
  async function setSlot(slot: string, file: File | null) {
    setErr(""); setBusy(slot);
    try { await adm("/content/images", { method: "PUT", json: { slot, url: file ? await uploadPhoto(file) : null } }); onSaved(); reloadLib(); } catch (e) { setErr(errText(e)); } finally { setBusy(""); }
  }
  async function del(url: string) {
    if (!confirm("Delete this photo from the library? Any place that uses it will show a broken image.")) return;
    try { await adm(`/media/${url.split("/").pop()}`, { method: "DELETE" }); reloadLib(); } catch (e) { setErr(errText(e)); }
  }
  return (
    <div className="space-y-8">
      {err && <Notice kind="error">{err}</Notice>}
      <ul className="space-y-4">
        {data.slots.map((slot) => {
          const info = SLOT_INFO[slot]; if (!info) return null;
          const url = data.images[slot];
          return (
            <li key={slot} className={`${card} flex flex-wrap gap-5`}>
              <div className="grid h-28 w-44 place-items-center overflow-hidden rounded-brand border border-silver bg-pale-green">
                {url || info.fallback ? <img src={url || info.fallback} alt="" className="size-full object-cover" /> : <span className="px-2 text-center text-sm text-charcoal/70">Animated glass (default)</span>}
              </div>
              <div className="min-w-60 flex-1 space-y-2">
                <h2 className="text-xl">{info.label} {url && <Badge tone="soft">Custom</Badge>}</h2>
                <p className="text-sm text-charcoal/80">{info.help}</p>
                <div className="flex flex-wrap gap-2">
                  <label className={`${btnPrimary} cursor-pointer`}><Upload size={16} /> {busy === slot ? "Uploading..." : url ? "Replace photo" : "Upload photo"}<input type="file" className="sr-only" accept="image/jpeg,image/png,image/webp,image/avif" disabled={!!busy} onChange={(e) => { const f = e.target.files?.[0]; if (f) setSlot(slot, f); e.target.value = ""; }} /></label>
                  {url && <button className={btnOutline} disabled={!!busy} onClick={() => setSlot(slot, null)}>Remove, use the default</button>}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <section>
        <h2 className="mb-3 text-2xl">Photo library</h2>
        <p className="mb-3 text-sm text-charcoal/80">Every uploaded photo, including product photos.</p>
        {!lib ? null : lib.files.length === 0 ? <p className="text-charcoal/80">No photos uploaded yet.</p> : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {lib.files.map((f) => <li key={f.url} className="space-y-2"><img src={f.url} alt="" loading="lazy" className="aspect-square w-full rounded-brand border border-silver object-cover" /><button className={`${btnDanger} w-full`} onClick={() => del(f.url)} aria-label="Delete photo"><Trash2 size={16} /></button></li>)}
          </ul>
        )}
      </section>
    </div>
  );
}
