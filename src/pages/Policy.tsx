import { POLICIES, SEO } from "../data/content";
import { Seo } from "../components/layout/Seo";
import { Prose } from "../components/ui/Prose";
import { Badge } from "../components/ui/Badge";

function PolicyPage({ kind }: { kind: "privacy" | "terms" }) {
  const meta = SEO.pages[kind];
  return (
    <>
      <Seo {...meta} path={`/${kind}`} />
      <div className="container-x section">
        <Badge>Draft, pending approval</Badge>
        <h1 className="mt-5 mb-10 !text-[clamp(2.25rem,5vw,4rem)]">{meta.title}</h1>
        <Prose markdown={POLICIES[kind]} />
      </div>
    </>
  );
}
export const PrivacyPage = () => <PolicyPage kind="privacy" />;
export const TermsPage = () => <PolicyPage kind="terms" />;
