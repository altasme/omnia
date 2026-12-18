// Payment methods are nominated in the admin. The customer pays outside the site and uploads a receipt screenshot.
export type PaymentKind = "gcash" | "maya" | "bank" | "cod";
export const PAYMENT_KINDS: { id: PaymentKind; label: string }[] = [
  { id: "gcash", label: "GCash" }, { id: "maya", label: "Maya" }, { id: "bank", label: "Bank transfer" }, { id: "cod", label: "Cash on delivery" },
];
export const isPaymentKind = (v: unknown): v is PaymentKind => PAYMENT_KINDS.some((k) => k.id === v);
export const kindLabel = (k: string) => PAYMENT_KINDS.find((x) => x.id === k)?.label ?? k;
// Everything except cash on delivery needs a receipt screenshot.
export const needsReceipt = (k: PaymentKind) => k !== "cod";

export const RECEIPT_MAX_BYTES = 5_000_000;
export const RECEIPT_ACCEPT = "image/jpeg,image/png,image/webp";

// Decide the file type from the first bytes, not from the name or the type the browser claims.
export function sniffImage(b: Uint8Array): "jpg" | "png" | "webp" | null {
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b.length > 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "png";
  if (b.length > 12 && b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return "webp";
  return null;
}

// What the customer sees for each payment method.
export type PublicPaymentMethod = { id: string; kind: PaymentKind; name: string; accountName: string; accountNumber: string; bankName: string; instructions: string; qrUrl: string; needsReceipt: boolean };

export type PaymentStatus = "unpaid" | "submitted" | "confirmed";
