import { Link } from "react-router-dom";
// Breadcrumb only, for pages whose own H1 is the content (product pages).
export function PageHeaderless({ trail }: { trail: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="container-x pt-6 text-sm text-charcoal/80">
      <ol className="flex flex-wrap items-center gap-2">
        <li><Link to="/" className="underline-offset-4 hover:underline">Home</Link></li>
        {trail.map((t) => <li key={t.label} className="flex items-center gap-2"><span aria-hidden="true">/</span>{t.to ? <Link to={t.to} className="underline-offset-4 hover:underline">{t.label}</Link> : <span aria-current="page">{t.label}</span>}</li>)}
      </ol>
    </nav>
  );
}
