import type { ContactConfig, FaqGroup, Value } from "../data/types";

// SITE CONTENT (spec section 7). These shapes are what a CMS will later return. No em or en dashes in copy.

export const ORG = {
  name: "Omnia Bio Wellness",
  short: "Omnia",
  tagline: "Beauty and wellness, beautifully considered.",
  legalName: null as string | null, // C6
  registration: null as string | null, // C6
  address: null as string | null, // C6
  social: { instagram: null as string | null, tiktok: null as string | null, youtube: null as string | null }, // C6
  siteUrl: "https://omniabio.altasme.com", // C8 proposed
};

// G2. A null channel is hidden everywhere. Fill at least one to launch.
export const CONTACT: ContactConfig = {
  email: null,
  phone: null,
  whatsapp: null,
  messenger: null,
  facebook: null,
};

export const NAV = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Products", to: "/products" },
  { label: "FAQs", to: "/faqs" },
  { label: "Contact", to: "/contact" },
];

export const FOOTER = {
  blurb: ORG.tagline,
  explore: NAV,
  policies: [
    { label: "Privacy Policy", to: "/privacy" },
    { label: "Terms of Use", to: "/terms" },
  ],
};

// Order of the home page. `enabled` is resolved against data at render time (hidden sections render nothing).
export const HOME_SECTIONS = ["hero", "intro", "collection", "values", "transparency", "knowledge", "faq", "cta"] as const;

export const HOME = {
  hero: {
    title: "Wellness, Beautifully Considered.",
    body: "Discover Omnia Bio Wellness, a beauty and wellness brand built around lovely products, simple rituals, and a fresh, modern way to feel your best.",
    primary: { label: "Explore the shop", to: "/products" },
    secondary: { label: "Track your order", to: "/track-order" },
  },
  intro: {
    title: "A Fresh Take on Wellness.",
    columns: [
      "Omnia Bio Wellness is a beauty and wellness brand with an eye for detail. We care about how a product looks, how it feels in your routine, and how honestly it is described.",
      "Browse the collection, find what suits your ritual, and order straight from this site.",
    ],
    cta: { label: "Learn more", to: "/about" },
  },
  collection: { title: "Discover the Omnia Collection.", cta: { label: "View all products", to: "/products" }, emptyTitle: "Our collection is being prepared.", emptyBody: "New pieces are on their way. Ask us what is coming." },
  values: {
    title: "Guided by Quality. Inspired by Innovation.",
    items: [
      { title: "Quality Focus", body: "Every product is chosen and presented with care and an eye for detail." },
      { title: "Fresh Thinking", body: "We follow what is new in beauty and wellness, and keep our words simple and true." },
      { title: "Customer Care", body: "Warm, clear answers to every question, whenever you ask." },
    ] satisfies Value[],
  },
  // C4: approved educational cards only. Empty hides the whole section.
  knowledge: { title: "Knowledge Through Innovation.", items: [] as { title: string; body: string; to: string }[] },
  faq: { title: "Questions, answered plainly.", cta: { label: "View all FAQs", to: "/faqs" }, count: 4 },
  cta: { title: "Discover Omnia Bio Wellness.", body: "Questions about Omnia, or about a product on this site? We would love to hear from you.", cta: { label: "Get in touch", to: "/contact" } },
};

export const ABOUT = {
  title: "Get to Know Omnia Bio Wellness.",
  intro: "A modern beauty and wellness brand, shaped by care for quality and honest, simple words.",
  // C1: null hides the section until the client supplies approved text.
  story: null as string | null,
  mission: null as string | null,
  vision: null as string | null,
  philosophy: {
    draft: true,
    title: "Our philosophy",
    body: "We believe feeling good starts with small, enjoyable rituals. We would rather offer a few products we love, described honestly, than a crowded shelf.",
  },
  values: [
    { title: "Quality", body: "Careful attention to detail in how we choose, describe, and present." },
    { title: "Transparency", body: "Clear descriptions and plain words, always." },
    { title: "Innovation", body: "A curious, fresh outlook on what beauty and wellness can become." },
    { title: "Customer Commitment", body: "Warm, clear, and unhurried answers to your questions." },
  ] satisfies Value[],
  cta: { title: "We would like to hear from you.", cta: { label: "Contact us", to: "/contact" } },
};

// C3 draft answers. They state no product facts.
export const FAQS: FaqGroup[] = [
  {
    title: "Ordering",
    items: [
      { q: "How do I place an order?", a: "Add products to your bag, then go to Checkout. Enter your details and delivery address, choose a delivery option for your region, and place your order." },
      { q: "Do I pay on the website?", a: "No payment is taken on this website. After you place your order we contact you to confirm availability, the final amount, and how to pay." },
      { q: "Can I change or cancel my order?", a: "Contact us as soon as you can after ordering and quote the order number shown on your confirmation page. We will let you know what is possible." },
      { q: "Why is there no Add to bag button on a product?", a: "A product can be added to your bag once it has a price. If you are interested in one that does not, contact us and we will help." },
    ],
  },
  {
    title: "Delivery",
    items: [
      { q: "How much does delivery cost?", a: "The fee depends on your region and the delivery option you choose. It is shown at Checkout before you place your order." },
      { q: "Where do you deliver?", a: "Choose your region at Checkout and the delivery options for it appear with their fees. If none appear for your region, please contact us." },
      { q: "How do I track my order?", a: "When your order is shipped out we share the tracking number with you. If you have not heard from us, contact us with your order number." },
    ],
  },
  {
    title: "Customer Support",
    items: [
      { q: "How can I contact Omnia?", a: "Use the Contact page. It lists the channels currently available." },
      { q: "What if something is wrong with my order?", a: "Contact us with your order number and tell us what happened. We will help you sort it out." },
    ],
  },
];

export const SEO = {
  titleSuffix: "Omnia Bio Wellness",
  default: { title: "Omnia Bio Wellness | Beauty and wellness, beautifully considered", description: "Omnia Bio Wellness is a beauty and wellness brand focused on quality, honest descriptions, and lovely products." },
  pages: {
    home: { title: "Omnia Bio Wellness | Wellness, Beautifully Considered", description: "Discover Omnia Bio Wellness, a beauty and wellness brand built around lovely products, simple rituals, and a fresh, modern way to feel your best." },
    about: { title: "About", description: "Get to know Omnia Bio Wellness: our philosophy, our values, and our care for quality." },
    products: { title: "Products", description: "Browse the Omnia collection and order online." },
    faqs: { title: "FAQs", description: "Plain answers to common questions about Omnia Bio Wellness." },
    contact: { title: "Contact", description: "Get in touch with Omnia Bio Wellness." },
    privacy: { title: "Privacy Policy", description: "Privacy Policy of Omnia Bio Wellness (draft, pending approval)." },
    terms: { title: "Terms of Use", description: "Terms of Use of Omnia Bio Wellness (draft, pending approval)." },
    notFound: { title: "Page not found", description: "The page you were looking for could not be found." },
  },
};
