export function FeatureCard({ index, title, body, dark = false }: { index?: number; title: string; body: string; dark?: boolean }) {
  return (
    <div className={`border-t pt-6 ${dark ? "border-mint/40" : "border-silver"}`}>
      {index != null && <p className={`font-serif text-5xl ${dark ? "text-mint" : "text-teal"}`} aria-hidden="true">{String(index).padStart(2, "0")}</p>}
      <h3 className={`mt-4 ${dark ? "!text-white" : ""}`}>{title}</h3>
      <p className={`mt-3 ${dark ? "text-white/85" : "text-charcoal/85"}`}>{body}</p>
    </div>
  );
}
