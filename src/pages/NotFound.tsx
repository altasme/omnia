import { SEO } from "../data/content";
import { Seo } from "../components/layout/Seo";
import { PageHeader } from "../components/sections/PageHeader";
import { Button } from "../components/ui/Button";

export function Component() {
  return (
    <>
      <Seo {...SEO.pages.notFound} path="/404" noindex />
      <PageHeader title="This page could not be found." actions={<><Button to="/">Back home</Button><Button to="/products" variant="outline">Shop the collection</Button></>}>
        The page may have moved, or the address may be mistyped.
      </PageHeader>
    </>
  );
}
