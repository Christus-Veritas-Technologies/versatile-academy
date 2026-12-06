/**
 * Every school-specific fact lives here so the brand can be swapped in one place.
 * Items marked TODO(brand) still need confirming with the school.
 */
export const SITE = {
  name: "First Class Academy",
  shortName: "FCA",
  /** The school's double-barrelled motto (Herald / Manica Post coverage). */
  motto: "Where standards are set",
  mottoLines: ["Where standards", "are set."] as const,
  secondMotto: "Carrying you over and beyond",
  tagline: "Where standards are set. Carrying you over and beyond.",
  founded: 2005,
  founders: "Mr and Mrs Mutsongodza",
  group: "First Class Group of Schools",
  address: "5629 Chimanimani Road, Sakubva, Mutare",
  city: "Mutare",
  phone: "+263 20 61933",
  phoneHref: "tel:+2632061933",
  /** TODO(brand): the school's real email; empty hides it. */
  email: "",
  facebook: "",
  mapsHref: "https://www.google.com/maps/search/?api=1&query=First+Class+Academy+Mutare",
  /** OpenStreetMap embed URL for the campus (export -> embed). Empty shows a placeholder panel. */
  mapEmbed: "",
  /** Admission numbers look like FCA/2024/0147. */
  admissionPrefix: "FCA",
  sampleAdmissionNo: "FCA/2024/0147",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  /** Shared demo logins shown on the portal login page (the admin login is never shown). */
  demoLogins: [
    { who: "Parent · Tendai Mlambo", id: "parent@firstclassacademy.co.zw", pw: "FirstClass2026" },
    { who: "Student · Nyasha Mlambo", id: "FCA/2024/0147", pw: "FirstClass2026" },
  ],
};

export const ADMISSION_RE = new RegExp(`^${SITE.admissionPrefix}\\/\\d{4}\\/\\d{4}$`, "i");

export const NAV = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/academics", label: "Academics" },
  { href: "/admissions", label: "Admissions" },
  { href: "/contact", label: "Contact" },
] as const;

export const soon = (feature: string) => `/coming-soon?f=${encodeURIComponent(feature)}`;

export const FOOTER = [
  {
    title: "School",
    links: [
      { label: "About us", href: "/about" },
      { label: "Academics", href: "/academics" },
      { label: "Student life", href: "/academics#clubs" },
      { label: "News & events", href: soon("News & events") },
    ],
  },
  {
    title: "Admissions",
    links: [
      { label: "How to apply", href: "/admissions#steps" },
      { label: "Entry requirements", href: "/admissions#requirements" },
      { label: "Fees & scholarships", href: "/admissions#fees" },
      { label: "FAQs", href: "/admissions#faqs" },
    ],
  },
  {
    title: "Results portal",
    links: [
      { label: "Log in", href: "/portal/login" },
      { label: "Create account", href: "/portal/signup" },
      { label: "Report cards", href: "/portal/results" },
      { label: "Portal help", href: "/contact?topic=Results%20portal" },
    ],
  },
];
