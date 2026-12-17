// Money is integer centavos everywhere. Format ONLY here (spec section 0.7).
const fmt = new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 2 });
export function formatPHP(centavos: number): string {
  if (!Number.isInteger(centavos)) throw new Error("formatPHP expects integer centavos");
  return fmt.format(centavos / 100);
}

// Parses a peso amount typed by a person ("1250", "1,250.5") into integer centavos. Returns null if it is not a valid amount.
export function parsePesos(input: string): number | null {
  const t = input.replace(/[,\s]/g, "").replace(/^\u20b1/, "");
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return null;
  const [whole, frac = ""] = t.split(".");
  return Number(whole) * 100 + Number(frac.padEnd(2, "0"));
}
export const toPesosInput = (centavos: number | null) => (centavos == null ? "" : (centavos / 100).toFixed(2));
