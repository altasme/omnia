// Minimal markdown for policy files: # ## headings, paragraphs, "- " lists. Output is escaped text only.
export type Block = { type: "h1" | "h2" | "p" | "li"; text: string };
export function parseMarkdown(src: string): Block[] {
  return src.split(/\r?\n/).map((l) => l.trimEnd()).filter(Boolean).map((l): Block =>
    l.startsWith("## ") ? { type: "h2", text: l.slice(3) } : l.startsWith("# ") ? { type: "h1", text: l.slice(2) } : l.startsWith("- ") ? { type: "li", text: l.slice(2) } : { type: "p", text: l });
}
