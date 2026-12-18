import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowDown, ArrowUp, Plus, Trash2, Upload } from "lucide-react";
import { adm, uploadPhoto, type AdminProduct } from "./adminApi";
import { Badge, btnDanger, btnOutline, btnPrimary, card, errText, Field, Notice, useData } from "./ui";
import { formatPHP, parsePesos, toPesosInput } from "../lib/money";
import { ineligibleReasons } from "../lib/eligibility";
import type { Product } from "../data/types";

const REASON: Record<string, string> = {
  "visibility is not published": "Set visibility to Published",
  "regulatory review is not approved": "Regulatory review must be Approved",
  "classification is not non_drug or otc": "Classification must be Non-drug or Over the counter",
  restricted: "Remove the Restricted flag",
  "approval evidence missing": "Fill in the approval evidence (authority, reference, date checked)",
  "sample product in production": "Sample products are not allowed in production",
};

export default function ProductsAdmin() {
  const { data, error } = useData(() => adm<{ products: AdminProduct[] }>("/products"));
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-4xl">Products</h1><Link to="/admin/products/new" className={btnPrimary}><Plus size={18} /> Add product</Link></div>
      <Notice>A product appears on the website only when every approval check passes. Prescription, investigational and unregistered products can never be listed.</Notice>
      {error && <Notice kind="error">{error}</Notice>}
      {!data ? <p>Loading...</p> : data.products.length === 0 ? <p className="text-charcoal/80">No products yet.</p> : (
        <div className="overflow-x-auto rounded-brand border border-silver bg-white">
          <table className="w-full min-w-[680px] text-left text-[0.9375rem]">
            <thead className="border-b border-silver text-sm text-charcoal/80"><tr><th className="p-3">Product</th><th className="p-3">Category</th><th className="p-3">Price</th><th className="p-3">Website</th></tr></thead>
            <tbody className="divide-y divide-silver">
              {data.products.map((p) => (
                <tr key={p.id} className="align-top hover:bg-pale-green">
                  <td className="p-3 font-medium"><Link to={`/admin/products/${p.id}`} className="text-emerald underline underline-offset-4">{p.name}</Link>{p.isSample && <span className="ml-2"><Badge>Sample</Badge></span>}</td>
                  <td className="p-3">{p.category ?? ""}</td>
                  <td className="p-3">{p.priceCentavos != null ? formatPHP(p.priceCentavos) : "No price"}</td>
                  <td className="p-3">{p.live ? <Badge tone="dark">Live</Badge> : <details><summary className="cursor-pointer"><Badge>Not live</Badge></summary><ul className="mt-2 list-disc pl-5 text-sm">{p.reasons.map((r) => <li key={r}>{REASON[r] ?? r}</li>)}</ul></details>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const blank = (): Product => ({
  id: "", slug: "", name: "", category: null, images: [], shortDescription: "", description: "", specifications: [], documentation: [], priceCentavos: null,
  visibility: "draft", regulatoryReview: "pending", classification: "unknown", approvalEvidence: null, restricted: false, inquiryApproved: false, featured: false, isSample: false,
});
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);

export function ProductForm({ preview }: { preview: boolean }) {
  const { id = "" } = useParams();
  const isNew = id === "new";
  const nav = useNavigate();
  const { data, error } = useData(() => (isNew ? Promise.resolve(null) : adm<{ product: AdminProduct }>(`/products/${id}`)), [id]);
  const [p, setP] = useState<Product>(blank());
  const [price, setPrice] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [busy, setBusy] = useState(false), [err, setErr] = useState(""), [ok, setOk] = useState("");
  useEffect(() => { if (data?.product) { setP(data.product); setPrice(toPesosInput(data.product.priceCentavos)); setSlugTouched(true); } }, [data]);

  const set = <K extends keyof Product>(k: K, v: Product[K]) => setP((s) => ({ ...s, [k]: v }));
  const cents = price.trim() === "" ? null : parsePesos(price);
  const reasons = ineligibleReasons({ ...p, isSample: p.isSample }, { allowSamples: preview });
  const canOrder = p.inquiryApproved && cents != null && cents > 0;

  async function save() {
    setErr(""); setOk("");
    if (price.trim() !== "" && cents === null) return setErr("Enter the price as a number, for example 1250 or 1250.50.");
    const body = { ...p, priceCentavos: cents, approvalEvidence: p.approvalEvidence && (p.approvalEvidence.authority || p.approvalEvidence.reference || p.approvalEvidence.checkedOn) ? p.approvalEvidence : null };
    setBusy(true);
    try {
      const r = isNew ? await adm<{ product: AdminProduct }>("/products", { method: "POST", json: body }) : await adm<{ product: AdminProduct }>(`/products/${id}`, { method: "PUT", json: body });
      setOk(r.product.live ? "Saved. This product is live on the website." : "Saved. This product is not live yet, see the checklist.");
      if (isNew) nav(`/admin/products/${r.product.id}`, { replace: true }); else setP(r.product);
    } catch (e) { setErr(errText(e)); } finally { setBusy(false); }
  }
  async function remove() {
    if (!confirm(`Delete "${p.name}"? This removes it from the website. Past orders keep their own copy of the item name and price.`)) return;
    try { await adm(`/products/${id}`, { method: "DELETE" }); nav("/admin/products"); } catch (e) { setErr(errText(e)); }
  }
  async function addImages(files: FileList | null) {
    if (!files) return; setErr("");
    try { const urls: string[] = []; for (const f of Array.from(files)) urls.push(await uploadPhoto(f)); set("images", [...p.images, ...urls.map((url) => ({ url, alt: "" }))]); } catch (e) { setErr(errText(e)); }
  }
  const move = (i: number, d: number) => { const a = [...p.images]; const j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; set("images", a); };
  const ev = p.approvalEvidence ?? { authority: "", reference: "", checkedOn: "" };

  if (error) return <Notice kind="error">{error}</Notice>;
  if (!isNew && !data) return <p>Loading...</p>;
  return (
    <div className="max-w-4xl space-y-8">
      <p><Link to="/admin/products" className="text-sm font-medium text-forest underline underline-offset-4">All products</Link></p>
      <h1 className="text-4xl">{isNew ? "Add product" : p.name || "Edit product"}</h1>

      <section className={`${card} space-y-4`}>
        <h2 className="text-2xl">Basics</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name"><input className="input" value={p.name} maxLength={120} onChange={(e) => { set("name", e.target.value); if (!slugTouched) set("slug", slugify(e.target.value)); }} /></Field>
          <Field label="Web address" hint={`/products/${p.slug || "..."}`}><input className="input" value={p.slug} maxLength={80} onChange={(e) => { setSlugTouched(true); set("slug", e.target.value.toLowerCase()); }} /></Field>
          <Field label="Category"><input className="input" value={p.category ?? ""} maxLength={60} onChange={(e) => set("category", e.target.value || null)} /></Field>
          <Field label="Price (PHP)" hint="Leave empty to show no price. A product needs a price to be ordered."><input className="input" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="1250.00" /></Field>
        </div>
        <Field label="Short description" hint="Shown on product cards. Up to 300 characters."><textarea className="input py-3" rows={2} maxLength={300} value={p.shortDescription} onChange={(e) => set("shortDescription", e.target.value)} /></Field>
        <Field label="Description" hint="Do not include dosage, how to use, or medical benefit claims."><textarea className="input py-3" rows={6} maxLength={5000} value={p.description} onChange={(e) => set("description", e.target.value)} /></Field>
        <div className="flex flex-wrap gap-x-8 gap-y-2">
          <label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="size-5 accent-emerald" checked={p.inquiryApproved} onChange={(e) => set("inquiryApproved", e.target.checked)} /> Customers can order this product</label>
          <label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="size-5 accent-emerald" checked={p.featured} onChange={(e) => set("featured", e.target.checked)} /> Feature on the home page</label>
          {preview && <label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="size-5 accent-emerald" checked={p.isSample} onChange={(e) => set("isSample", e.target.checked)} /> Sample product (preview only)</label>}
        </div>
        {!canOrder && p.inquiryApproved && <Notice>Add a price greater than zero so customers can add this product to their cart.</Notice>}
      </section>

      <section className={`${card} space-y-4`}>
        <h2 className="text-2xl">Photos</h2>
        {p.images.length === 0 && <p className="text-charcoal/80">No photos yet. Without a photo the product shows a placeholder tile.</p>}
        <ul className="space-y-3">
          {p.images.map((im, i) => (
            <li key={im.url + i} className="flex flex-wrap items-center gap-3 rounded-brand border border-silver p-3">
              <img src={im.url} alt="" className="size-20 rounded-brand object-cover" />
              <input className="input min-w-48 flex-1" aria-label="Describe this photo" placeholder="Describe the photo (for screen readers)" value={im.alt} onChange={(e) => set("images", p.images.map((x, j) => (j === i ? { ...x, alt: e.target.value } : x)))} />
              <div className="flex gap-1">
                <button type="button" className={btnOutline} aria-label="Move up" onClick={() => move(i, -1)}><ArrowUp size={16} /></button>
                <button type="button" className={btnOutline} aria-label="Move down" onClick={() => move(i, 1)}><ArrowDown size={16} /></button>
                <button type="button" className={btnDanger} aria-label="Remove photo" onClick={() => set("images", p.images.filter((_, j) => j !== i))}><Trash2 size={16} /></button>
              </div>
            </li>
          ))}
        </ul>
        <label className={`${btnOutline} cursor-pointer`}><Upload size={16} /> Upload photos<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple className="sr-only" onChange={(e) => { addImages(e.target.files); e.target.value = ""; }} /></label>
        <p className="text-sm text-charcoal/75">Use clear photos on a white background, portrait 4:5 works best. JPG, PNG, WebP or AVIF up to 8 MB.</p>
      </section>

      <section className={`${card} space-y-4`}>
        <h2 className="text-2xl">Specifications</h2>
        {p.specifications.map((s, i) => (
          <div key={i} className="grid gap-3 sm:grid-cols-[1fr_2fr_auto]">
            <input className="input" aria-label="Label" placeholder="Label" value={s.label} onChange={(e) => set("specifications", p.specifications.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} />
            <input className="input" aria-label="Value" placeholder="Value" value={s.value} onChange={(e) => set("specifications", p.specifications.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))} />
            <button type="button" className={btnDanger} aria-label="Remove row" onClick={() => set("specifications", p.specifications.filter((_, j) => j !== i))}><Trash2 size={16} /></button>
          </div>
        ))}
        <button type="button" className={btnOutline} onClick={() => set("specifications", [...p.specifications, { label: "", value: "" }])}><Plus size={16} /> Add row</button>
        <h2 className="pt-4 text-2xl">Documents</h2>
        <p className="text-sm text-charcoal/75">A document is shown on the website only when it is marked as verified.</p>
        {p.documentation.map((d, i) => (
          <div key={i} className="grid gap-3 sm:grid-cols-[1fr_2fr_auto_auto]">
            <input className="input" aria-label="Document title" placeholder="Title" value={d.title} onChange={(e) => set("documentation", p.documentation.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} />
            <input className="input" aria-label="Document link" placeholder="https://..." value={d.url} onChange={(e) => set("documentation", p.documentation.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)))} />
            <label className="flex min-h-11 items-center gap-2"><input type="checkbox" className="size-5 accent-emerald" checked={d.verified} onChange={(e) => set("documentation", p.documentation.map((x, j) => (j === i ? { ...x, verified: e.target.checked } : x)))} /> Verified</label>
            <button type="button" className={btnDanger} aria-label="Remove document" onClick={() => set("documentation", p.documentation.filter((_, j) => j !== i))}><Trash2 size={16} /></button>
          </div>
        ))}
        <button type="button" className={btnOutline} onClick={() => set("documentation", [...p.documentation, { title: "", url: "", verified: false }])}><Plus size={16} /> Add document</button>
      </section>

      <section className={`${card} space-y-4`}>
        <h2 className="text-2xl">Regulatory approval</h2>
        <Notice>Only products that are non-drug or over the counter, reviewed and approved, with evidence on file, appear on the website. Do not enter an approval you have not checked.</Notice>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Visibility"><select className="input" value={p.visibility} onChange={(e) => set("visibility", e.target.value as Product["visibility"])}><option value="draft">Draft (hidden)</option><option value="published">Published</option></select></Field>
          <Field label="Classification"><select className="input" value={p.classification} onChange={(e) => set("classification", e.target.value as Product["classification"])}>
            <option value="unknown">Unknown</option><option value="non_drug">Non-drug</option><option value="otc">Over the counter</option><option value="prescription">Prescription (never listed)</option><option value="investigational">Investigational (never listed)</option></select></Field>
          <Field label="Regulatory review"><select className="input" value={p.regulatoryReview} onChange={(e) => set("regulatoryReview", e.target.value as Product["regulatoryReview"])}><option value="pending">Pending</option><option value="approved">Approved</option><option value="restricted">Restricted</option></select></Field>
          <label className="flex min-h-11 items-center gap-3 self-end"><input type="checkbox" className="size-5 accent-emerald" checked={p.restricted} onChange={(e) => set("restricted", e.target.checked)} /> Restricted product</label>
          <Field label="Approving authority" hint="For example the agency that registered or classified it."><input className="input" value={ev.authority} onChange={(e) => set("approvalEvidence", { ...ev, authority: e.target.value })} /></Field>
          <Field label="Registration or reference number"><input className="input" value={ev.reference} onChange={(e) => set("approvalEvidence", { ...ev, reference: e.target.value })} /></Field>
          <Field label="Date you checked it"><input className="input" type="date" value={ev.checkedOn} onChange={(e) => set("approvalEvidence", { ...ev, checkedOn: e.target.value })} /></Field>
        </div>
      </section>

      <section className={`${card} space-y-3`} aria-live="polite">
        <h2 className="text-2xl">Website status</h2>
        {reasons.length === 0 ? <p><Badge tone="dark">Will be live</Badge> once saved.</p> : <><p><Badge>Not live</Badge> Still needed:</p><ul className="list-disc pl-5">{reasons.map((r) => <li key={r}>{REASON[r] ?? r}</li>)}</ul></>}
      </section>

      {err && <Notice kind="error">{err}</Notice>}{ok && <Notice kind="ok">{ok}</Notice>}
      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center gap-3 border-t border-silver bg-off-white/95 px-4 py-4 md:-mx-8 md:px-8">
        <button className={btnPrimary} onClick={save} disabled={busy || !p.name.trim() || !p.slug.trim()}>{busy ? "Saving..." : "Save product"}</button>
        {!isNew && <button className={`${btnDanger} ml-auto`} onClick={remove}><Trash2 size={16} /> Delete product</button>}
      </div>
    </div>
  );
}
