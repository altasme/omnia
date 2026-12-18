// The order number and mobile number are kept for this browser tab only, so the payment screen can find the order just placed.
// They never go in the address bar. Nothing here is a secret the server trusts: the Worker checks both again on every call.
const PAY = "omnia.pay", THANKS = "omnia.thanks";
export type PayState = { number: string; phone: string };
export type Thanks = { number: string; totalCentavos: number; method: { kind: string; name: string } | null };

const read = <T,>(k: string): T | null => { try { const v = sessionStorage.getItem(k); return v ? (JSON.parse(v) as T) : null; } catch { return null; } };
const write = (k: string, v: unknown) => { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };

export const savePay = (s: PayState) => write(PAY, s);
export const loadPay = () => read<PayState>(PAY);
export const clearPay = () => { try { sessionStorage.removeItem(PAY); } catch { /* ignore */ } };
export const saveThanks = (t: Thanks) => write(THANKS, t);
export const loadThanks = () => read<Thanks>(THANKS);
