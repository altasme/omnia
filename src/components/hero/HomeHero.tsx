import { GlassHero } from "./GlassHero";

// First viewport: a live glass molecule over water, the headline set over the bright sky, the shop action
// immediately available. The water drains into the brand emerald so the next band continues it.
export function HomeHero({ title, body }: { title: string; body: string }) {
  return (
    <section aria-labelledby="hero-h" className="relative isolate min-h-[max(700px,calc(100svh-113px))] overflow-hidden bg-emerald md:min-h-[620px] md:h-[calc(100svh-121px)] md:max-h-[900px]">
      <GlassHero />
      <div className="container-x relative z-10 pt-10 md:pt-[8vh]">
        <div className="max-w-[44rem]">
          <h1 id="hero-h" className="rise">{title}</h1>
          <p className="rise mt-5 max-w-lg text-base leading-relaxed text-charcoal md:mt-6 md:text-[1.1875rem]" style={{ "--d": "140ms" } as React.CSSProperties}>{body}</p>
        </div>
      </div>
    </section>
  );
}
