import { MessageCircle } from "lucide-react";
import type { Product } from "../../data/types";
import { primaryChannel } from "../../lib/cta";
import { track } from "../../lib/analytics";
import { Button } from "../ui/Button";

// The CORE purchase action (renders in the PurchaseSlot position). Only for inquiryApproved products, only with a channel.
export function InquiryButton({ product: p }: { product: Product }) {
  if (!p.inquiryApproved) return null;
  const c = primaryChannel(`Hello, I would like to ask about: ${p.name}`);
  if (!c) return null;
  return (
    <Button href={c.href} external={c.external} onClick={() => track("inquiry_click", { channel: c.id, product: p.id })}>
      <MessageCircle size={18} /> Inquire about this product
    </Button>
  );
}
