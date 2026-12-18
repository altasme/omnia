import { CONTACT } from "../data/content";
import type { Channel, ChannelId, ContactConfig } from "../data/types";

// Contact channels are the only customer action in CORE. A null value hides the channel (hard gate G2).
export function buildChannels(c: ContactConfig, message?: string): Channel[] {
  const out: Channel[] = [];
  const enc = encodeURIComponent;
  if (c.messenger) out.push({ id: "messenger", label: "Messenger", href: `https://m.me/${enc(c.messenger)}`, external: true });
  if (c.whatsapp) out.push({ id: "whatsapp", label: "WhatsApp", href: `https://wa.me/${c.whatsapp.replace(/\D/g, "")}${message ? `?text=${enc(message)}` : ""}`, external: true });
  if (c.phone) out.push({ id: "phone", label: "Call us", href: `tel:${c.phone.replace(/[^\d+]/g, "")}`, external: false });
  if (c.email) out.push({ id: "email", label: "Email", href: `mailto:${c.email}${message ? `?subject=${enc("Inquiry")}&body=${enc(message)}` : ""}`, external: false });
  if (c.facebook && /^https:\/\//i.test(c.facebook)) out.push({ id: "facebook", label: "Facebook", href: c.facebook, external: true });
  if (c.instagram && /^https:\/\//i.test(c.instagram)) out.push({ id: "instagram", label: "Instagram", href: c.instagram, external: true });
  return out;
}

export const getChannels = (message?: string) => buildChannels(CONTACT, message);
export const hasChannels = () => getChannels().length > 0;
export const primaryChannel = (message?: string): Channel | null => getChannels(message).find((c) => c.id !== "facebook" && c.id !== "instagram") ?? getChannels(message)[0] ?? null;
export const CHANNEL_ORDER: ChannelId[] = ["messenger", "whatsapp", "phone", "email", "facebook", "instagram"];
