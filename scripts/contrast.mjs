// WCAG contrast for every text/background pair used. Run: node scripts/contrast.mjs
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lin = (c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const L = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const mix = (fg, bg, a) => fg.map((v, i) => Math.round(v * a + bg[i] * (1 - a)));
const ratio = (a, b) => { const [x, y] = [L(a), L(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const C = { emerald: "#064E45", forest: "#0B6255", teal: "#248F85", mint: "#B7DDD3", pale: "#F0F5EC", white: "#FFFFFF", off: "#F7F9F7", charcoal: "#202B29", silver: "#DDE5E2" };
const pairs = [
  ["charcoal body on white", hex(C.charcoal), hex(C.white)], ["charcoal body on pale-green", hex(C.charcoal), hex(C.pale)], ["charcoal body on off-white", hex(C.charcoal), hex(C.off)],
  ["charcoal/85 on white", mix(hex(C.charcoal), hex(C.white), 0.85), hex(C.white)], ["charcoal/80 on white", mix(hex(C.charcoal), hex(C.white), 0.8), hex(C.white)],
  ["charcoal/85 on pale-green", mix(hex(C.charcoal), hex(C.pale), 0.85), hex(C.pale)], ["charcoal/85 on off-white", mix(hex(C.charcoal), hex(C.off), 0.85), hex(C.off)],
  ["emerald headings on white", hex(C.emerald), hex(C.white)], ["emerald headings on pale-green", hex(C.emerald), hex(C.pale)],
  ["forest eyebrow on white", hex(C.forest), hex(C.white)], ["forest eyebrow on pale-green", hex(C.forest), hex(C.pale)], ["forest on off-white", hex(C.forest), hex(C.off)],
  ["white on emerald (button)", hex(C.white), hex(C.emerald)], ["white on forest (button hover)", hex(C.white), hex(C.forest)],
  ["mint on emerald (footer, eyebrow)", hex(C.mint), hex(C.emerald)], ["white/85 on emerald", mix(hex(C.white), hex(C.emerald), 0.85), hex(C.emerald)],
  ["emerald on mint (light button hover)", hex(C.emerald), hex(C.mint)], ["teal 48px numerals on white (large only)", hex(C.teal), hex(C.white)],
  ["input border charcoal/60 on white (1.4.11 needs 3)", mix(hex(C.charcoal), hex(C.white), 0.6), hex(C.white)],
];
for (const [n, f, b] of pairs) { const r = ratio(f, b); console.log(`${r.toFixed(2).padStart(6)}  ${r >= 4.5 ? "AA " : r >= 3 ? "AA-large/UI" : "FAIL"}  ${n}`); }
