import { SEO } from "../data/content";
import { Seo } from "../components/layout/Seo";
import { PageHero } from "../components/sections/HeroSection";
import { Button } from "../components/ui/Button";

export function Component() {
  return (
    <>
      <Seo {...SEO.pages.notFound} path="/404" noindex />
      <PageHero eyebrow="404" title="This page could not be found." actions={<><Button to="/">BACK HOME</Button><Button to="/products" variant="outline">VIEW PRODUCTS</Button></>}>
        The page may have moved, or the address may be mistyped.
      </PageHero>
    </>
  );
}
