import * as Dialog from "@radix-ui/react-dialog";
import { useState } from "react";
import { X } from "lucide-react";
import type { Product } from "../../data/types";
import { Placeholder } from "../ui/Placeholder";

export function ProductGallery({ product: p }: { product: Product }) {
  const [i, setI] = useState(0);
  if (!p.images.length) return <Placeholder name={p.name} className="rounded-brand" />;
  const img = p.images[i];
  return (
    <div>
      <Dialog.Root>
        <Dialog.Trigger className="block w-full overflow-hidden rounded-brand bg-off-white" aria-label={`Enlarge image: ${img.alt}`}>
          <img src={img.url} alt={img.alt} width={1000} height={1250} className="aspect-[4/5] w-full cursor-zoom-in object-cover" />
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className="overlay fixed inset-0 z-50 bg-charcoal/80" />
          <Dialog.Content className="on-dark fixed inset-4 z-50 grid place-items-center md:inset-10" aria-describedby={undefined}>
            <Dialog.Title className="sr-only">{p.name}</Dialog.Title>
            <img src={img.url} alt={img.alt} className="max-h-full max-w-full rounded-brand bg-white object-contain" />
            <Dialog.Close className="absolute right-0 top-0 grid size-12 place-items-center rounded-brand bg-white text-emerald" aria-label="Close image"><X /></Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      {p.images.length > 1 && (
        <ul className="mt-3 grid grid-cols-5 gap-3">
          {p.images.map((m, k) => (
            <li key={m.url}><button type="button" onClick={() => setI(k)} aria-label={`Show image ${k + 1}`} aria-current={k === i} className={`block w-full overflow-hidden rounded-brand border-2 ${k === i ? "border-emerald" : "border-transparent"}`}><img src={m.url} alt="" loading="lazy" className="aspect-[4/5] w-full object-cover" /></button></li>
          ))}
        </ul>
      )}
    </div>
  );
}
