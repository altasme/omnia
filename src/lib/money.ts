// Money is integer centavos everywhere. Format ONLY here (spec section 0.7).
const fmt = new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 2 });
export function formatPHP(centavos: number): string {
  if (!Number.isInteger(centavos)) throw new Error("formatPHP expects integer centavos");
  return fmt.format(centavos / 100);
}
