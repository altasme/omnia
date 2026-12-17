import { Link } from "react-router-dom";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "outline" | "light" | "ghost";
const base =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-brand px-7 text-[0.8125rem] font-semibold uppercase tracking-[0.14em] transition-colors duration-200 select-none";
const variants: Record<Variant, string> = {
  primary: "bg-emerald text-white hover:bg-forest",
  outline: "border border-emerald text-emerald hover:bg-emerald hover:text-white",
  light: "bg-white text-emerald hover:bg-mint",
  ghost: "border border-mint text-mint hover:bg-mint hover:text-emerald",
};

type Props = { variant?: Variant; className?: string; children: ReactNode } & (
  | ({ to: string } & Omit<ComponentProps<typeof Link>, "to" | "className">)
  | ({ href: string; external?: boolean } & Omit<ComponentProps<"a">, "href" | "className">)
  | ({ to?: undefined; href?: undefined } & Omit<ComponentProps<"button">, "className">)
);

export function Button(props: Props) {
  const { variant = "primary", className = "", children, ...rest } = props;
  const cls = `${base} ${variants[variant]} ${className}`;
  if ("to" in rest && rest.to) {
    const { to, ...r } = rest as { to: string } & Record<string, unknown>;
    return <Link to={to} className={cls} {...r}>{children}</Link>;
  }
  if ("href" in rest && rest.href) {
    const { href, external, ...r } = rest as { href: string; external?: boolean } & Record<string, unknown>;
    return <a href={href} className={cls} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...r}>{children}</a>;
  }
  return <button type="button" className={cls} {...(rest as ComponentProps<"button">)}>{children}</button>;
}
