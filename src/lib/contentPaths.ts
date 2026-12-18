import { ORG, CONTACT, HOME, ABOUT, CONTACT_PAGE, FAQ_PAGE, FAQS, SEO } from "../content/site";

// The editable website text. Every string (or empty channel) in these blocks can be overridden from /admin.
// Navigation targets, ids and URLs are never editable, so an override can not redirect a visitor.
const ROOTS: Record<string, unknown> = { ORG, CONTACT, HOME, ABOUT, CONTACT_PAGE, FAQ_PAGE, FAQS, SEO };
const SKIP = /^(to|href|url|id|slug|icon|key|path|siteUrl|image|img)$/;
export const GROUP_LABEL: Record<string, string> = { ORG: "Brand", CONTACT: "Contact channels", HOME: "Home page", ABOUT: "About page", CONTACT_PAGE: "Contact page", FAQ_PAGE: "FAQs page heading", FAQS: "FAQs", SEO: "Search and sharing" };

export type EditableField = { path: string; group: string; label: string; value: string; long: boolean };

function walk(node: unknown, path: string[], out: { path: string; value: string }[]) {
  if (typeof node === "string") out.push({ path: path.join("."), value: node });
  else if (node === null && path.length) out.push({ path: path.join("."), value: "" });
  else if (Array.isArray(node)) node.forEach((v, i) => walk(v, [...path, String(i)], out));
  else if (node && typeof node === "object") for (const [k, v] of Object.entries(node)) if (!SKIP.test(k)) walk(v, [...path, k], out);
}

// Defaults are captured once, before any override is applied, so "restore default" always works.
let DEFAULTS: EditableField[] | null = null;
export function editableFields(): EditableField[] {
  if (DEFAULTS) return DEFAULTS;
  const out: { path: string; value: string }[] = [];
  for (const [name, root] of Object.entries(ROOTS)) walk(root, [name], out);
  DEFAULTS = out.map((f) => ({
    path: f.path, group: f.path.split(".")[0], value: f.value, long: f.value.length > 90,
    label: f.path.split(".").slice(1).join(" / ").replace(/\b(\d+)\b/g, (n) => String(Number(n) + 1)),
  }));
  return DEFAULTS;
}
export const isEditablePath = (p: string) => editableFields().some((f) => f.path === p);

// Browser only: writes overrides into the live content objects. An empty value means "none" for a channel.
export function applyTextOverrides(map: Record<string, string>) {
  for (const [path, value] of Object.entries(map)) {
    const parts = path.split(".");
    let node: any = ROOTS[parts[0]];
    for (let i = 1; i < parts.length - 1 && node != null; i++) node = node[parts[i]];
    const last = parts[parts.length - 1];
    if (node == null || !(last in node)) continue;
    node[last] = value === "" && (parts[0] === "CONTACT" || node[last] === null) ? null : value;
  }
}
editableFields(); // capture defaults before any override is applied
