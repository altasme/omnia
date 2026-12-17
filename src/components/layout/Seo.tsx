import { Head } from "vite-react-ssg";
import { IS_PREVIEW, SEO } from "../../data/content";
import { absolute, organizationLd, SITE_URL } from "../../lib/seo";

type Props = { title: string; description: string; path: string; jsonLd?: object; noindex?: boolean; home?: boolean };
export function Seo({ title, description, path, jsonLd, noindex, home }: Props) {
  const full = home ? title : `${title} | ${SEO.titleSuffix}`;
  const url = absolute(path);
  const image = `${SITE_URL}/og-default.png`;
  const robots = IS_PREVIEW || noindex ? "noindex, nofollow" : "index, follow";
  return (
    <Head>
      <title>{full}</title>
      <meta name="description" content={description} />
      <meta name="robots" content={robots} />
      <link rel="canonical" href={url} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Omnia Bio Wellness" />
      <meta property="og:title" content={full} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={image} />
      <meta name="twitter:card" content="summary_large_image" />
      {home && <script type="application/ld+json">{JSON.stringify(organizationLd())}</script>}
      {jsonLd && <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>}
    </Head>
  );
}
