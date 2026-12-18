import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowDown, ArrowUp, ImageIcon, Package, Plus, Search, Trash2, Upload } from "lucide-react";
import { adm, uploadPhoto, type AdminProduct } from "./adminApi";
import { Badge, btnDanger, btnGhost, btnOutline, btnPrimary, Card, Empty, errText, Field, Loading, Notice, PageHeader, Toggle, useData } from "./ui";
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
  const [q, setQ] = useState(""), [view, setView] = useState<"all" | "live" | "hidden">("all");
  const all = data?.products ?? [];
  const live = all.filter((p) => p.live).length;
  const rows = all.filter((p) => (view === "all" || (view === "live" ? p.live : !p.live)) && (q === "" || `${p.name} ${p.category ?? ""}`.toLowerCase().includes(q.toLowerCase())));
  const tab = (id: typeof view, label: string, n: number) => (
    <button key={id} onClick={() => setView(id)} aria-pressed={view === id} className={`inline-flex min-h-10 items-center gap-2 border-b-2 px-4 text-sm font-medium transition-colors ${view === id ? "border-emerald text-emerald" : "border-transparent text-charcoal/75 hover:text-charcoal"}`}>
      {label}<span className={`tnum rounded-full px-2 py-0.5 text-xs ${view === id ? "bg-emerald text-white" : "bg-silver/70 text-charcoal/80"}`}>{n}</span></button>
  );
  return (
    <div>
      <PageHeader title="Products" desc="Your catalogue and prices. A product appears on the website only when every approval check passes." actions={<Link to="/admin/products/new" className={btnPrimary}><Plus size={16} /> Add product</Link>} />
      {error && <Notice kind="error">{error}</Notice>}
      <Card pad={false}>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-3 border-b border-silver px-3 pt-1 sm:px-4">
          <div className="-mb-px flex flex-wrap">{tab("all", "All", all.length)}{tab("live", "Live", live)}{tab("hidden", "Not live", all.length - live)}</div>
          <label className="relative my-2 ml-auto w-full sm:w-64"><Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-charcoal/60" aria-hidden="true" /><input className="input !pl-9" type="search" placeholder="Search products" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search products" /></label>
        </div>
        {!data ? <div className="p-5"><Loading /></div> : rows.length === 0 ? (
          <Empty icon={Package} title={all.length === 0 ? "No products yet" : "No products match"} body={all.length === 0 ? "Add your first product to start building the collection." : "Try another filter or search term."} action={all.length === 0 ? <Link to="/admin/products/new" className={btnPrimary}><Plus size={16} /> Add product</Link> : undefined} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead><tr><th className="th">Product</th><th className="th">Category</th><th className="th text-right">Price</th><th className="th">Website</th></tr></thead>
              <tbody>
                {rows.map((p) => (
                  <tr key={p.id} className="row-link align-top">
                    <td className="td">
                      <Link to={`/admin/products/${p.id}`} className="flex items-center gap-3">
                        {p.images[0] ? <img src={p.images[0].url} alt="" className="size-11 rounded-md border border-silver object-cover" /> : <span className="grid size-11 place-items-center rounded-md bg-pale-green text-forest"><ImageIcon size={18} /></span>}
                        <span><span className="block font-semibold text-emerald hover:underline">{p.name}</span><span className="text-xs text-charcoal/70">/products/{p.slug}</span>{p.isSample && <span className="ml-2 align-middle"><Badge>Sample</Badge></span>}</span>
                      </Link>
                    </td>
                    <td className="td text-charcoal/80">{p.category ?? "No category"}</td>
                    <td className="td tnum text-right font-medium">{p.priceCentavos != null ? formatPHP(p.priceCentavos) : <span className="font-normal text-charcoal/60">No price</span>}</td>
                    <td className="td">{p.live ? <Badge tone="soft" dot>Live</Badge> : (
                      <details><summary className="cursor-pointer list-none"><Badge tone="warn" dot>Not live</Badge><span className="ml-2 text-xs text-forest underline">What is missing</span></summary>
                        <ul className="mt-2 list-disc space-y-0.5 pl-5 text-xs text-charcoal/80">{p.reasons.map((r) => <li key={r}>{REASON[r] ?? r}</li>)}</ul></details>
                    )}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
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
  if (!isNew && !data) return <Loading rows={5} />;
  const live = reasons.length === 0;
  return (
    <div>
      <PageHeader back={{ to: "/admin/products", label: "All products" }} title={isNew ? "Add product" : p.name || "Edit product"}
        desc={isNew ? "Fill in the details, then save. The status panel shows what is still needed to go live." : `/products/${p.slug}`}
        actions={<>{!isNew && <button className={btnDanger} onClick={remove}><Trash2 size={16} /> Delete</button>}<button className={btnPrimary} onClick={save} disabled={busy || !p.name.trim() || !p.slug.trim()}>{busy ? "Saving..." : "Save product"}</button></>} />
      {err && <div className="mb-4"><Notice kind="error">{err}</Notice></div>}{ok && <div className="mb-4"><Notice kind="ok">{ok}</Notice></div>}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <Card title="Basics" desc="What customers see on the product card and page.">
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Name"><input className="input" value={p.name} maxLength={120} onChange={(e) => { set("name", e.target.value); if (!slugTouched) set("slug", slugify(e.target.value)); }} /></Field>
                <Field label="Web address" hint={`/products/${p.slug || "..."}`}><input className="input" value={p.slug} maxLength={80} onChange={(e) => { setSlugTouched(true); set("slug", e.target.value.toLowerCase()); }} /></Field>
                <Field label="Category"><input className="input" value={p.category ?? ""} maxLength={60} onChange={(e) => set("category", e.target.value || null)} /></Field>
                <Field label="Price (PHP)" hint="Leave empty to show no price. A product needs a price to be ordered."><input className="input" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="1250.00" /></Field>
              </div>
              <Field label="Short description" hint="Shown on product cards. Up to 300 characters."><textarea className="input" rows={2} maxLength={300} value={p.shortDescription} onChange={(e) => set("shortDescription", e.target.value)} /></Field>
              <Field label="Description" hint="Do not include dosage, how to use, or medical benefit claims."><textarea className="input" rows={6} maxLength={5000} value={p.description} onChange={(e) => set("description", e.target.value)} /></Field>
            </div>
          </Card>

          <Card title="Photos" desc="Portrait 4:5 on a white background works best. JPG, PNG, WebP or AVIF up to 8 MB."
            actions={<label className={`${btnOutline} cursor-pointer`}><Upload size={16} /> Upload photos<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple className="sr-only" onChange={(e) => { addImages(e.target.files); e.target.value = ""; }} /></label>}>
            {p.images.length === 0 ? <Empty icon={ImageIcon} title="No photos yet" body="Without a photo the product shows a placeholder tile." /> : (
              <ul className="space-y-3">
                {p.images.map((im, i) => (
                  <li key={im.url + i} className="flex flex-wrap items-center gap-3 rounded-lg border border-silver p-3">
                    <img src={im.url} alt="" className="size-16 rounded-md object-cover" />
                    {i === 0 && <Badge tone="soft">Main photo</Badge>}
                    <input className="input min-w-48 flex-1" aria-label="Describe this photo" placeholder="Describe the photo (for screen readers)" value={im.alt} onChange={(e) => set("images", p.images.map((x, j) => (j === i ? { ...x, alt: e.target.value } : x)))} />
                    <div className="flex gap-1">
                      <button type="button" className={btnOutline} aria-label="Move up" onClick={() => move(i, -1)}><ArrowUp size={16} /></button>
                      <button type="button" className={btnOutline} aria-label="Move down" onClick={() => move(i, 1)}><ArrowDown size={16} /></button>
                      <button type="button" className={btnDanger} aria-label="Remove photo" onClick={() => set("images", p.images.filter((_, j) => j !== i))}><Trash2 size={16} /></button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="Specifications" desc="Short label and value rows shown on the product page."
            actions={<button type="button" className={btnGhost} onClick={() => set("specifications", [...p.specifications, { label: "", value: "" }])}><Plus size={16} /> Add row</button>}>
            {p.specifications.length === 0 ? <p className="text-sm text-charcoal/70">No specifications added.</p> : (
              <div className="space-y-3">
                {p.specifications.map((s, i) => (
                  <div key={i} className="grid gap-3 sm:grid-cols-[1fr_2fr_auto]">
                    <input className="input" aria-label="Label" placeholder="Label" value={s.label} onChange={(e) => set("specifications", p.specifications.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} />
                    <input className="input" aria-label="Value" placeholder="Value" value={s.value} onChange={(e) => set("specifications", p.specifications.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))} />
                    <button type="button" className={btnDanger} aria-label="Remove row" onClick={() => set("specifications", p.specifications.filter((_, j) => j !== i))}><Trash2 size={16} /></button>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card title="Documents" desc="A document is shown on the website only when it is marked as verified."
            actions={<button type="button" className={btnGhost} onClick={() => set("documentation", [...p.documentation, { title: "", url: "", verified: false }])}><Plus size={16} /> Add document</button>}>
            {p.documentation.length === 0 ? <p className="text-sm text-charcoal/70">No documents added.</p> : (
              <div className="space-y-3">
                {p.documentation.map((d, i) => (
                  <div key={i} className="grid items-center gap-3 sm:grid-cols-[1fr_2fr_auto_auto]">
                    <input className="input" aria-label="Document title" placeholder="Title" value={d.title} onChange={(e) => set("documentation", p.documentation.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} />
                    <input className="input" aria-label="Document link" placeholder="https://..." value={d.url} onChange={(e) => set("documentation", p.documentation.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)))} />
                    <Toggle label="Verified" checked={d.verified} onChange={(v) => set("documentation", p.documentation.map((x, j) => (j === i ? { ...x, verified: v } : x)))} />
                    <button type="button" className={btnDanger} aria-label="Remove document" onClick={() => set("documentation", p.documentation.filter((_, j) => j !== i))}><Trash2 size={16} /></button>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card title="Regulatory approval" desc="Only non-drug or over the counter products, reviewed and approved with evidence on file, appear on the website. Do not enter an approval you have not checked.">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Visibility"><select className="input" value={p.visibility} onChange={(e) => set("visibility", e.target.value as Product["visibility"])}><option value="draft">Draft (hidden)</option><option value="published">Published</option></select></Field>
              <Field label="Classification"><select className="input" value={p.classification} onChange={(e) => set("classification", e.target.value as Product["classification"])}>
                <option value="unknown">Unknown</option><option value="non_drug">Non-drug</option><option value="otc">Over the counter</option><option value="prescription">Prescription (never listed)</option><option value="investigational">Investigational (never listed)</option></select></Field>
              <Field label="Regulatory review"><select className="input" value={p.regulatoryReview} onChange={(e) => set("regulatoryReview", e.target.value as Product["regulatoryReview"])}><option value="pending">Pending</option><option value="approved">Approved</option><option value="restricted">Restricted</option></select></Field>
              <div className="self-end pb-2"><Toggle label="Restricted product" checked={p.restricted} onChange={(v) => set("restricted", v)} /></div>
              <Field label="Approving authority" hint="For example the agency that registered or classified it."><input className="input" value={ev.authority} onChange={(e) => set("approvalEvidence", { ...ev, authority: e.target.value })} /></Field>
              <Field label="Registration or reference number"><input className="input" value={ev.reference} onChange={(e) => set("approvalEvidence", { ...ev, reference: e.target.value })} /></Field>
              <Field label="Date you checked it"><input className="input" type="date" value={ev.checkedOn} onChange={(e) => set("approvalEvidence", { ...ev, checkedOn: e.target.value })} /></Field>
            </div>
          </Card>
        </div>

        <div className="space-y-6 lg:sticky lg:top-20">
          <Card title="Website status">
            <div aria-live="polite">
              {live ? <p className="flex items-center gap-2"><Badge tone="soft" dot>Will be live</Badge><span className="text-sm text-charcoal/80">once saved</span></p> : (<>
                <p className="mb-2 flex items-center gap-2"><Badge tone="warn" dot>Not live</Badge><span className="text-sm text-charcoal/80">Still needed</span></p>
                <ul className="list-disc space-y-1 pl-5 text-sm">{reasons.map((r) => <li key={r}>{REASON[r] ?? r}</li>)}</ul>
              </>)}
            </div>
          </Card>
          <Card title="Selling options">
            <div className="space-y-4">
              <Toggle label="Customers can order this product" hint="Needs a price above zero." checked={p.inquiryApproved} onChange={(v) => set("inquiryApproved", v)} />
              <Toggle label="Feature on the home page" checked={p.featured} onChange={(v) => set("featured", v)} />
              {preview && <Toggle label="Sample product" hint="Preview builds only." checked={p.isSample} onChange={(v) => set("isSample", v)} />}
              {!canOrder && p.inquiryApproved && <Notice kind="warn">Add a price greater than zero so customers can add this product to their cart.</Notice>}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
