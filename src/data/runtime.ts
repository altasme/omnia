import { applyTextOverrides } from "../lib/contentPaths";

// Website content edited in /admin. Applied in the browser after hydration so prerendered HTML and the first client
// render always match. Returns true when anything was overridden so the layout can re-render once.
let images: Record<string, string> = {};
export const slotImage = (slot: string, fallback: string) => images[slot] || fallback;
export const hasSlot = (slot: string) => !!images[slot];

let loaded: Promise<boolean> | null = null;
export function loadContent(): Promise<boolean> {
  return (loaded ??= fetch("/api/content").then((r) => (r.ok ? r.json() : null)).then((d) => {
    if (!d) return false;
    applyTextOverrides(d.text ?? {});
    images = d.images ?? {};
    return Object.keys(d.text ?? {}).length + Object.keys(images).length > 0;
  }).catch(() => false));
}
