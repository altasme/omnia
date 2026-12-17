import type { ContactConfig, FaqGroup, Value } from "../data/types";

// SITE CONTENT (spec section 7). These shapes are what a CMS will later return. No em or en dashes in copy.

export const ORG = {
  name: "Omnia Bio Wellness",
  short: "Omnia",
  tagline: "A modern perspective on biotechnology and wellness.",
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
  { label: "Quality", to: "/quality" },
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
    title: "Advancing Wellness Through Science and Innovation.",
    body: "Discover Omnia Bio Wellness, where a commitment to quality, thoughtful product presentation, and a modern perspective on wellness come together.",
    primary: { label: "Shop the collection", to: "/products" },
    secondary: { label: "About Omnia", to: "/about" },
  },
  trust: [
    { title: "Verified before listed", body: "A product appears only after its regulatory evidence is on file." },
    { title: "Order online", body: "Choose your products, enter your delivery address and place your order here." },
    { title: "Confirmed with you", body: "Omnia confirms availability and the final amount, and arranges payment and delivery with you." },
  ] satisfies Value[],
  intro: {
    title: "A Modern Perspective on Wellness.",
    columns: [
      "Omnia Bio Wellness brings a considered, science-minded point of view to the way wellness is presented. We believe people deserve information that is clear, honest, and offered with care.",
      "This site is a place to learn how we think and to shop products whose information has been verified.",
    ],
    cta: { label: "Learn more", to: "/about" },
  },
  collection: { title: "Discover the Omnia Collection.", cta: { label: "View all products", to: "/products" }, emptyTitle: "Our collection is being prepared.", emptyBody: "Products are listed here once their information has been verified. Ask us about what is coming." },
  values: {
    title: "Guided by Quality. Inspired by Innovation.",
    items: [
      { title: "Quality Focus", body: "We aim to present everything with attention to detail and accuracy." },
      { title: "Scientific Perspective", body: "We value evidence and clear thinking, and we keep what we say within what can be verified." },
      { title: "Customer Commitment", body: "We aim to answer every question with courtesy, clarity, and respect for your time." },
    ] satisfies Value[],
  },
  transparency: {
    title: "A Commitment to Quality and Transparency.",
    body: "We publish product information only once it has been verified. Where something has not been verified, we say less rather than more. Every listed product carries a record like this one.",
    checks: [
      "Published by Omnia",
      "Regulatory review approved",
      "Classified as non-drug or over the counter",
      "Not restricted",
      "Evidence on file, with the authority, reference and date checked",
    ],
    never: "Prescription and investigational products are never listed.",
    cta: { label: "Explore our standards", to: "/quality" },
    labelRows: [
      { field: "Product", value: "Your product's name" },
      { field: "Listing", value: "Published" },
      { field: "Regulatory review", value: "Approved" },
      { field: "Classification", value: "Non-drug or over the counter" },
      { field: "Restricted", value: "No" },
      { field: "Evidence on file", value: "Authority, reference, date checked" },
    ],
    labelNote: "Illustration of the fields. The real record appears on each product page.",
  },
  // C4: approved educational cards only. Empty hides the whole section.
  knowledge: { title: "Knowledge Through Innovation.", items: [] as { title: string; body: string; to: string }[] },
  faq: { title: "Questions, answered plainly.", cta: { label: "View all FAQs", to: "/faqs" }, count: 4 },
  cta: { title: "Discover Omnia Bio Wellness.", body: "Questions about Omnia, or about a product on this site? We would be glad to hear from you.", cta: { label: "Get in touch", to: "/contact" } },
};

export const ABOUT = {
  title: "Get to Know Omnia Bio Wellness.",
  intro: "A modern perspective on biotechnology and wellness, shaped by care for quality and honesty in how we present it.",
  // C1: null hides the section until the client supplies approved text.
  story: null as string | null,
  mission: null as string | null,
  vision: null as string | null,
  philosophy: {
    draft: true,
    title: "Our philosophy",
    body: "We believe wellness is best approached with curiosity, evidence, and restraint. We would rather present less, accurately, than more, loosely.",
  },
  values: [
    { title: "Quality", body: "Careful attention to detail in how we select, describe, and present." },
    { title: "Transparency", body: "Verified information only, and plain words about what we do not yet know." },
    { title: "Innovation", body: "A forward-looking, science-minded curiosity about what wellness can become." },
    { title: "Customer Commitment", body: "Courteous, clear, and unhurried answers to your questions." },
  ] satisfies Value[],
  cta: { title: "We would like to hear from you.", cta: { label: "Contact us", to: "/contact" } },
};

export const QUALITY = {
  title: "Quality and Standards.",
  intro: "How we think about quality, and what we will and will not say.",
  philosophy: {
    draft: true,
    body: "Quality begins with honesty. We describe only what we can stand behind, and we show supporting documents only after they have been verified.",
  },
  principles: [
    { title: "Verified before shown", body: "A document appears on this site only after it has been checked." },
    { title: "No claims we cannot support", body: "We do not publish medical or performance claims." },
    { title: "Clear about gaps", body: "When information is not yet available, we say so rather than imply it." },
    { title: "Open to questions", body: "Ask us what we know and how we know it." },
  ] satisfies Value[],
  // C5: null hides the sourcing section.
  sourcing: null as string | null,
  documentsEmpty: "Verified documents will be listed here as they become available.",
};

// C3 draft answers. They state no product facts.
export const FAQS: FaqGroup[] = [
  {
    title: "About Omnia",
    items: [
      { q: "What is Omnia Bio Wellness?", a: "Omnia Bio Wellness is a biotechnology and wellness brand with a focus on quality, transparency, and a modern, science-minded perspective." },
      { q: "How do I learn more about Omnia?", a: "Visit the About and Quality pages, or get in touch through the Contact page." },
    ],
  },
  {
    title: "Product Information",
    items: [
      { q: "Why is the collection empty or limited?", a: "Products appear on this site only after their information has been verified. We would rather show fewer products than unverified ones." },
      { q: "How do I order?", a: "Add products that show a price to your bag, then go to Checkout. Enter your details and delivery address, choose a delivery option for your region, and place your order. We contact you to confirm availability, the final amount, and payment. No payment is taken on this website." },
      { q: "Where can I find product documents?", a: "Verified documents are shown on a product page when they are available." },
    ],
  },
  {
    title: "Customer Support",
    items: [
      { q: "How can I contact Omnia?", a: "Use the Contact page. It lists the channels currently available." },
      { q: "Can you give medical advice?", a: "No. For medical questions, please speak with a licensed health professional. Please do not send medical histories or prescription details through any channel." },
    ],
  },
];

export const SEO = {
  titleSuffix: "Omnia Bio Wellness",
  default: { title: "Omnia Bio Wellness | A modern perspective on biotechnology and wellness", description: "Omnia Bio Wellness is a premium biotechnology and wellness brand focused on quality, transparency, and thoughtful product presentation." },
  pages: {
    home: { title: "Omnia Bio Wellness | Advancing Wellness Through Science and Innovation", description: "Discover Omnia Bio Wellness, where a commitment to quality, thoughtful product presentation, and a modern perspective on wellness come together." },
    about: { title: "About", description: "Get to know Omnia Bio Wellness: our philosophy, our values, and our commitment to quality and transparency." },
    products: { title: "Products", description: "Browse the Omnia collection. Products are listed only after their information has been verified." },
    quality: { title: "Quality and Standards", description: "How Omnia Bio Wellness approaches quality, verification, and transparency." },
    faqs: { title: "FAQs", description: "Plain answers to common questions about Omnia Bio Wellness." },
    contact: { title: "Contact", description: "Get in touch with Omnia Bio Wellness." },
    privacy: { title: "Privacy Policy", description: "Privacy Policy of Omnia Bio Wellness (draft, pending approval)." },
    terms: { title: "Terms of Use", description: "Terms of Use of Omnia Bio Wellness (draft, pending approval)." },
    notFound: { title: "Page not found", description: "The page you were looking for could not be found." },
  },
};
