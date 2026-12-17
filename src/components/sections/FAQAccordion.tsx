import * as Accordion from "@radix-ui/react-accordion";
import { Plus } from "lucide-react";
import type { ReactNode } from "react";

export type AccItem = { q: string; a: ReactNode };
export function FAQAccordion({ items, idPrefix = "faq", defaultOpen }: { items: AccItem[]; idPrefix?: string; defaultOpen?: string }) {
  return (
    <Accordion.Root type="single" collapsible defaultValue={defaultOpen} className="border-t border-silver">
      {items.map((f, i) => (
        <Accordion.Item key={f.q} value={`${idPrefix}-${i}`} className="border-b border-silver">
          <Accordion.Header>
            <Accordion.Trigger className="group flex min-h-14 w-full items-center justify-between gap-6 py-5 text-left font-display text-xl text-emerald md:text-2xl">
              {f.q}
              <Plus size={22} strokeWidth={1.5} className="shrink-0 text-forest transition-transform duration-300 group-data-[state=open]:rotate-45" aria-hidden="true" />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className="acc-content overflow-hidden"><div className="max-w-2xl pb-6 text-charcoal/85">{f.a}</div></Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
