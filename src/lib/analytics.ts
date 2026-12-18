// Spec section 11. No personal data, ever. Cloudflare Web Analytics (cookieless) records page views via its beacon.
// Custom events are dispatched to window.__omniaTrack if a handler is installed (a later upgrade), otherwise ignored.
type EventName = "view_item" | "search" | "inquiry_click" | "add_to_bag" | "begin_checkout" | "order_message_click" | "purchase_request" | "inquiry_submit";
export function track(name: EventName, props: Record<string, string | number | undefined> = {}) {
  if (typeof window === "undefined") return;
  (window as unknown as { __omniaTrack?: (n: string, p: object) => void }).__omniaTrack?.(name, props);
}
