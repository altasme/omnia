// PH-04. Product without an image.
export function Placeholder({ name, className = "" }: { name: string; className?: string }) {
  return (
    <div className={`flex aspect-[4/5] w-full flex-col items-center justify-center gap-1.5 border border-silver bg-pale-green px-6 text-center ${className}`} role="img" aria-label={`${name || "Product"}: image coming soon`}>
      {name && <span className="font-display text-2xl leading-tight text-emerald">{name}</span>}
      <span className="text-xs font-medium text-forest">Image coming soon</span>
    </div>
  );
}
