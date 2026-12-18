// The ONLY place components read site copy from (spec section 0.5). A CMS later replaces these re-exports.
export { ORG, CONTACT, NAV, FOOTER, HOME_SECTIONS, HOME, ABOUT, CONTACT_PAGE, FAQ_PAGE, FAQS, SEO } from "../content/site";
import privacyMd from "../content/policies/privacy.md?raw";
import termsMd from "../content/policies/terms.md?raw";

export const POLICIES = { privacy: privacyMd, terms: termsMd } as const;
export const IS_PREVIEW = import.meta.env.VITE_PREVIEW === "1";
