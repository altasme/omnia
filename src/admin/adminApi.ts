import { createContext } from "react";
import { api } from "../lib/api";
import type { Product } from "../data/types";

// Screens show the last answer straight away and refresh in the background. Any change (POST, PUT, PATCH, DELETE) empties it.
export const dataCache = new Map<string, unknown>();
export const adm = <T = any>(path: string, init: Parameters<typeof api>[1] = {}) => {
  if (init.method && init.method !== "GET") dataCache.clear();
  return api<T>(`/api/admin${path}`, { ...init, admin: true });
};

export type Stats = { orders: Record<string, number>; products: { total: number; live: number }; inquiries: { new: number } };
export const StatsCtx = createContext<{ stats: Stats | null; reload: () => void }>({ stats: null, reload: () => {} });

export type Stage = "pending" | "processing" | "shipped" | "completed" | "cancelled";
// The four stages an order moves through. A cancelled order ends as "cancelled".
export const STAGES: { id: Stage; label: string }[] = [{ id: "pending", label: "To confirm" }, { id: "processing", label: "Processing" }, { id: "shipped", label: "Shipped out" }, { id: "completed", label: "Completed" }];
export const stageLabel = (s: string) => (s === "cancelled" ? "Cancelled" : STAGES.find((x) => x.id === s)?.label ?? s);
export type PayStatus = "unpaid" | "submitted" | "confirmed";
export const payStatusLabel = (s: string) => (s === "confirmed" ? "Confirmed" : s === "submitted" ? "To verify" : "Awaiting payment");

export type Order = {
  id: string; number: string; status: Stage; createdAt: string; updatedAt: string;
  customer: { name: string; phone: string; email: string };
  address: { region: string; province: string; city: string; barangay: string; street: string; postal: string };
  items: { id: string; name: string; qty: number; unitCentavos: number }[];
  subtotalCentavos: number; deliveryFeeCentavos: number; totalCentavos: number;
  providerName: string | null; notes: string | null; trackingNumber: string | null; courier: string | null;
  shippedAt: string | null; completedAt: string | null; history: { at: string; status: string; by: string; note: string }[];
  payment: { status: PayStatus; method: { kind: string; name: string } | null; hasReceipt: boolean; submittedAt: string | null; confirmedAt: string | null; confirmedBy: string | null };
};
export type OrderListItem = { id: string; number: string; status: Stage; createdAt: string; customer: { name: string }; address: { region: string }; totalCentavos: number; payment: { status: PayStatus; method: { kind: string; name: string } | null } };
export type PaymentMethodAdmin = { id: string; kind: "gcash" | "maya" | "bank" | "cod"; name: string; accountName: string; accountNumber: string; bankName: string; instructions: string; qrUrl: string; active: boolean };
export type Inquiry = { id: string; createdAt: string; firstName: string; phone: string; email: string; message: string; status: "new" | "contacted" | "closed"; note: string; handledAt: string | null; handledBy: string | null };
export type AdminProduct = Product & { live: boolean; reasons: string[] };
export type Provider = { id: string; name: string; note: string; active: boolean; rules: { region: string; feeCentavos: number; eta: string; active: boolean }[] };

export const fmtDate = (iso: string | null) => (iso ? new Date(iso).toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" }) : "");

export async function uploadPhoto(file: File): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch("/api/admin/media", { method: "POST", body: form, headers: { "X-Requested-With": "omnia-admin" }, credentials: "same-origin" });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "Upload failed.");
  return data.url as string;
}
