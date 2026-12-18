import { Button } from "../ui/Button";
import { GlassHero } from "./GlassHero";

type Action = { label: string; to: string };
// First viewport: a live glass molecule over water, the headline set over the bright sky, the shop action
// immediately available. The water drains into the brand emerald so the next band continues it.
export function HomeHero({ title, body, primary, secondary }: { title: string; body: string; primary: Action; secondary: Action }) {
  return (
    <section aria-labelledby="hero-h" className="relative isolate min-h-[max(700px,calc(100svh-113px))] overflow-hidden bg-emerald md:min-h-[620px] md:h-[calc(100svh-121px)] md:max-h-[900px]">
      <GlassHero />
      <div className="container-x relative z-10 pt-10 md:pt-[8vh]">
        <div className="max-w-[44rem]">
          <h1 id="hero-h" className="rise">{title}</h1>
          <p className="rise mt-5 max-w-lg text-base leading-relaxed text-charcoal md:mt-6 md:text-[1.1875rem]" style={{ "--d": "140ms" } as React.CSSProperties}>{body}</p>
          <div className="rise mt-7 flex gap-3 md:mt-8" style={{ "--d": "280ms" } as React.CSSProperties}>
            <Button to={primary.to} className="flex-none whitespace-nowrap !px-3.5 !text-sm md:!px-7 md:!text-[0.9375rem]">{primary.label}</Button>
            <Button to={secondary.to} variant="outline" className="flex-1 whitespace-nowrap bg-white/60 !px-3.5 !text-sm md:flex-none md:!px-7 md:!text-[0.9375rem]">{secondary.label}</Button>
          </div>
        </div>
      </div>
    </section>
  );
}
