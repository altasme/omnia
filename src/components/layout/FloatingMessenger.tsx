import { MessageCircle, Phone, Mail } from "lucide-react";
import { primaryChannel } from "../../lib/cta";
import { track } from "../../lib/analytics";

// Hidden when no channel exists (G2). Sits bottom right; the layout reserves space so it never covers content.
export function FloatingMessenger() {
  const c = primaryChannel();
  if (!c || c.id === "facebook" || c.id === "instagram") return null; // social profiles are not a quick chat or call action
  const Icon = c.id === "phone" ? Phone : c.id === "email" ? Mail : MessageCircle;
  return (
    <a href={c.href} {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})} onClick={() => track("inquiry_click", { channel: c.id })}
      aria-label={c.id === "messenger" ? "Chat with us on Messenger" : c.id === "whatsapp" ? "Chat with us on WhatsApp" : c.id === "phone" ? "Call us" : "Email us"}
      className="fixed bottom-4 right-4 z-30 grid size-14 place-items-center rounded-full bg-emerald text-white shadow-[0_8px_24px_-6px_rgba(6,78,69,0.55)] transition-transform hover:scale-105 hover:bg-forest md:bottom-6 md:right-6">
      <Icon size={24} strokeWidth={1.5} />
    </a>
  );
}
