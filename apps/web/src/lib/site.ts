export const SITE = {
  name: "Versatile Academy",
  motto: "VA for Varsity",
  tagline: "Where learning is evidently real.",
  address: "3–7 Josiah Tongogara, Palmerston, Mutare",
  phone: "+263 78 876 2360",
  phoneHref: "tel:+263788762360",
  email: "hello@versatileacademy.co.zw",
  facebook: "https://www.facebook.com/search/top?q=Versatile%20Academy%20Mutare",
  mapsHref: "https://www.google.com/maps/search/?api=1&query=Josiah+Tongogara+Palmerston+Mutare",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
};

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
