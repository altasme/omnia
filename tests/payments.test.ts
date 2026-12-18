import { describe, expect, it } from "vitest";
import { isPaymentKind, needsReceipt, PAYMENT_KINDS, sniffImage } from "../src/lib/payments";

describe("payment methods", () => {
  it("offers GCash, Maya, bank transfer and cash on delivery", () => {
    expect(PAYMENT_KINDS.map((k) => k.id)).toEqual(["gcash", "maya", "bank", "cod"]);
    expect(isPaymentKind("gcash")).toBe(true);
    expect(isPaymentKind("paypal")).toBe(false);
  });
  it("needs a receipt for everything except cash on delivery", () => {
    expect(needsReceipt("gcash")).toBe(true);
    expect(needsReceipt("maya")).toBe(true);
    expect(needsReceipt("bank")).toBe(true);
    expect(needsReceipt("cod")).toBe(false);
  });
});

describe("receipt file sniffing", () => {
  const pad = (b: number[]) => new Uint8Array([...b, ...new Array(16).fill(0)]);
  it("accepts JPG, PNG and WebP by their first bytes", () => {
    expect(sniffImage(pad([0xff, 0xd8, 0xff, 0xe0]))).toBe("jpg");
    expect(sniffImage(pad([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe("png");
    expect(sniffImage(pad([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]))).toBe("webp");
  });
  it("rejects scripts, HTML, SVG and PDFs even if renamed to .png", () => {
    const enc = (t: string) => new Uint8Array([...new TextEncoder().encode(t), ...new Array(16).fill(0)]);
    expect(sniffImage(enc("<script>alert(1)</script>"))).toBeNull();
    expect(sniffImage(enc("<svg xmlns='http://www.w3.org/2000/svg'></svg>"))).toBeNull();
    expect(sniffImage(enc("%PDF-1.7"))).toBeNull();
    expect(sniffImage(new Uint8Array(0))).toBeNull();
  });
});
