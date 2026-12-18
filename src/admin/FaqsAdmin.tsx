import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, CircleHelp, Plus, RotateCcw, Trash2 } from "lucide-react";
import { adm } from "./adminApi";
import { btnDanger, btnGhost, btnOutline, btnPrimary, Card, Empty, errText, Field, Loading, Notice, PageHeader, useData } from "./ui";

type Faq = { q: string; a: string };

export default function FaqsAdmin() {
  const { data, error, reload } = useData(() => adm<{ faqs: Faq[]; custom: boolean }>("/faqs"));
  const [list, setList] = useState<Faq[]>([]);
  const [saved, setSaved] = useState("[]");
  const [busy, setBusy] = useState(false), [err, setErr] = useState(""), [ok, setOk] = useState("");
  useEffect(() => { if (data) { setList(data.faqs); setSaved(JSON.stringify(data.faqs)); } }, [data]);
  const dirty = JSON.stringify(list) !== saved;
  const set = (i: number, patch: Partial<Faq>) => setList((l) => l.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const move = (i: number, d: number) => setList((l) => { const a = [...l]; const j = i + d; if (j < 0 || j >= a.length) return l; [a[i], a[j]] = [a[j], a[i]]; return a; });

  async function save() {
    setErr(""); setOk("");
    const blank = list.findIndex((f) => !f.q.trim() || !f.a.trim());
    if (blank >= 0) return setErr(`Question ${blank + 1} needs both a question and an answer. Fill it in or remove it.`);
    setBusy(true);
    try { await adm("/faqs", { method: "PUT", json: { faqs: list } }); setOk("Saved. The FAQs on the website are updated."); reload(); } catch (e) { setErr(errText(e)); } finally { setBusy(false); }
  }
  async function restore() {
    if (!confirm("Replace all FAQs with the original built-in set? Your changes will be lost.")) return;
    setErr(""); setOk("");
    try { await adm("/faqs", { method: "DELETE" }); setOk("Restored the original FAQs."); reload(); } catch (e) { setErr(errText(e)); }
  }
  async function remove(i: number) {
    if (!confirm("Remove this question? It disappears from the website when you save.")) return;
    setList((l) => l.filter((_, j) => j !== i));
  }

  return (
    <div className="max-w-4xl">
      <PageHeader title="FAQs" desc="The questions and answers on the FAQs page. The first few also appear on the home page."
        actions={<><button className={btnOutline} onClick={restore} disabled={!data?.custom}><RotateCcw size={16} /> Restore original</button><button className={btnPrimary} onClick={save} disabled={busy || !dirty}>{busy ? "Saving..." : "Save changes"}</button></>} />
      {error && <Notice kind="error">{error}</Notice>}
      <div className="space-y-4">
        {err && <Notice kind="error">{err}</Notice>}{ok && <Notice kind="ok">{ok}</Notice>}
        {dirty && <Notice kind="warn">You have unsaved changes. Visitors will not see them until you save.</Notice>}
        {!data ? <Loading rows={3} /> : list.length === 0 ? (
          <Card pad={false}><Empty icon={CircleHelp} title="No FAQs" body="The FAQs page shows a short message until you add a question." action={<button className={btnPrimary} onClick={() => setList([{ q: "", a: "" }])}><Plus size={16} /> Add a question</button>} /></Card>
        ) : (
          <ol className="space-y-4">
            {list.map((f, i) => (
              <li key={i}>
                <Card title={`Question ${i + 1}`} actions={
                  <div className="flex gap-1">
                    <button type="button" className={btnOutline} aria-label={`Move question ${i + 1} up`} disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp size={16} /></button>
                    <button type="button" className={btnOutline} aria-label={`Move question ${i + 1} down`} disabled={i === list.length - 1} onClick={() => move(i, 1)}><ArrowDown size={16} /></button>
                    <button type="button" className={btnDanger} aria-label={`Remove question ${i + 1}`} onClick={() => remove(i)}><Trash2 size={16} /></button>
                  </div>}>
                  <div className="space-y-4">
                    <Field label="Question"><input className="input" value={f.q} maxLength={250} onChange={(e) => set(i, { q: e.target.value })} /></Field>
                    <Field label="Answer"><textarea className="input" rows={4} maxLength={3000} value={f.a} onChange={(e) => set(i, { a: e.target.value })} /></Field>
                  </div>
                </Card>
              </li>
            ))}
          </ol>
        )}
        {list.length > 0 && <button className={btnGhost} onClick={() => setList([...list, { q: "", a: "" }])}><Plus size={16} /> Add a question</button>}
      </div>
    </div>
  );
}
