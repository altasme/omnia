import { POLICIES, SEO } from "../data/content";
import { Seo } from "../components/layout/Seo";
import { PageHeader } from "../components/sections/PageHeader";
import { Prose } from "../components/ui/Prose";
import { Badge } from "../components/ui/Badge";

function PolicyPage({ kind }: { kind: "privacy" | "terms" }) {
  const meta = SEO.pages[kind];
  return (
    <>
      <Seo {...meta} path={`/${kind}`} />
      <PageHeader title={meta.title} trail={[{ label: meta.title }]}><Badge>Draft, pending approval</Badge></PageHeader>
      <div className="container-x section"><Prose markdown={POLICIES[kind]} /></div>
    </>
  );
}
export const PrivacyPage = () => <PolicyPage kind="privacy" />;
export const TermsPage = () => <PolicyPage kind="terms" />;
