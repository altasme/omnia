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
  instagram: "https://www.instagram.com/omniabiowellness",
};

export const CONTACT_PAGE = {
  title: "Let's Connect.",
  intro: "Send us an inquiry or reach us through any channel below. We would be glad to hear from you.",
  formTitle: "Send us an inquiry",
  formIntro: "Leave your details and our team will get back to you.",
  success: "Thank you. We received your inquiry and will contact you soon.",
  channelsTitle: "Find us online",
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
  columns: [
    { title: "Shop", links: [{ label: "All products", to: "/products" }, { label: "Your cart", to: "/cart" }, { label: "Checkout", to: "/checkout" }, { label: "Track your order", to: "/track-order" }] },
    { title: "Help", links: [{ label: "About us", to: "/about" }, { label: "FAQs", to: "/faqs" }, { label: "Contact us", to: "/contact" }] },
  ],
  contactTitle: "Get in touch",
  contactNote: "Questions about an order? Message us and quote your order number.",
  backToTop: "Back to top",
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
    title: "Discover Products That Inspire Your Routine.",
    columns: [
      "Explore the Omnia Bio Wellness collection, thoughtfully curated for those who value beauty, wellness, and quality in every detail. From product selection to presentation, every detail is considered to bring a fresh perspective to your everyday routine.",
      "Find the products that interest you, explore the collection, and place your order directly through our website.",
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
    draft: false,
    title: "Our Philosophy",
    body: "We believe every product should have a purpose in your routine. That's why we focus on thoughtfully selected products that bring together quality, innovation, and a considered approach to beauty and wellness. Our goal is to make discovering products you love a more personal and enjoyable experience.",
  },
  valuesTitle: "Four Values That Define Our Beauty Philosophy.",
  values: [
    { title: "Beauty in Every Detail", body: "We believe beauty is found in the details. From thoughtful product selection to quality presentation, every element contributes to a more refined beauty experience." },
    { title: "The Art of Self-Care", body: "We celebrate the little rituals that make time for yourself meaningful, turning everyday routines into moments of personal care and confidence." },
    { title: "Inspired by Innovation", body: "Beauty is always evolving. We embrace fresh ideas, emerging trends, and new possibilities that shape the future of beauty and wellness." },
    { title: "Beauty That Feels Personal", body: "Every beauty journey is different. We believe in helping people discover products that complement their preferences, routines, and individual sense of beauty." },
  ] satisfies Value[],
  cta: { title: "We would like to hear from you.", cta: { label: "Contact us", to: "/contact" } },
};

// C3 draft answers. They state no product facts.
export const FAQ_PAGE = {
  title: "Frequently Asked Questions",
  intro: "A smoother shopping experience starts with knowing what to expect.",
};

export const FAQS: FaqGroup[] = [
  {
    title: "Ordering",
    items: [
      { q: "How do I place an order?", a: "Browse our product collection, choose the products you want, and add them to your cart. Once you're ready, proceed to checkout and follow the instructions to submit your order. Our team will assist you with the next steps." },
      { q: "Do I pay on the website?", a: "You can place your order through our website. Payment arrangements and instructions will be provided during the order process. Please follow the payment details provided by our team to complete your purchase." },
      { q: "Can I change or cancel my order?", a: "If you need to update or cancel an order, please contact our team as soon as possible. We'll check the status of your order and let you know what changes can still be accommodated." },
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
    faqs: { title: "FAQs", description: "How to order, pay, and change or cancel an order with Omnia Bio Wellness." },
    contact: { title: "Contact", description: "Get in touch with Omnia Bio Wellness." },
    privacy: { title: "Privacy Policy", description: "Privacy Policy of Omnia Bio Wellness (draft, pending approval)." },
    terms: { title: "Terms of Use", description: "Terms of Use of Omnia Bio Wellness (draft, pending approval)." },
    notFound: { title: "Page not found", description: "The page you were looking for could not be found." },
  },
};
