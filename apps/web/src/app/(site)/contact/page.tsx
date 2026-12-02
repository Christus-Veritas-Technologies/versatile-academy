import type { Metadata } from "next";
import { Suspense } from "react";
import { HoverLift, MotionDiv, Reveal, Stagger, StaggerItem } from "@/components/motion";
import { ContactForm } from "@/components/site/contact-form";
import { Container, SectionHeading } from "@/components/site/section-heading";
import { Skeleton } from "@/components/ui/skeleton";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Contact",
  description: "Questions about admissions, fees or the results portal? Send us a message and the office will reply within a day.",
};

const cards = [
  { label: "Visit", title: "3–7 Josiah Tongogara, Palmerston, Mutare", link: "Get directions →", href: SITE.mapsHref, external: true },
  { label: "Call", title: SITE.phone, sub: "Mon – Fri, 8 am – 4 pm", href: SITE.phoneHref },
  { label: "Email", title: "hello@versatile academy.co.zw", sub: "Reply within a day", href: `mailto:${SITE.email}` },
  { label: "Open day", title: "Sat, 12 Dec 2026", link: "Book a place →", href: "/contact?topic=School%20tour", dark: true },
];

export default function ContactPage() {
  return (
    <>
      <Container className="pt-12 sm:pt-16">
        <div className="grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-16">
          <SectionHeading as="h1" eyebrow="Contact" title={["We'd love to ", { em: "hear" }, " from you."]} />
          <Reveal delay={0.4}>
            <p className="text-lg leading-relaxed text-muted-ink">
              Got a question about admissions, fees or the results portal? Send us a message and someone from the office will get back to you within a day.
            </p>
          </Reveal>
        </div>
      </Container>

      <Container className="mt-12 grid gap-4 sm:mt-14 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-5">
        <Reveal className="rounded-[32px] border border-line bg-white p-5 sm:p-10">
          <h2 className="font-display text-[28px] font-bold tracking-tight sm:text-[32px]">Send us a message</h2>
          <Suspense fallback={<Skeleton className="mt-8 h-[520px]" />}>
            <ContactForm />
          </Suspense>
        </Reveal>

        <div className="flex flex-col gap-4">
          <Stagger className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2">
            {cards.map((c) => (
              <StaggerItem key={c.label}>
                <HoverLift className="h-full">
                  <a
                    href={c.href}
                    target={c.external ? "_blank" : undefined}
                    rel={c.external ? "noreferrer" : undefined}
                    className={cn(
                      "group flex h-full flex-col rounded-[24px] border p-5 transition-shadow duration-500 hover:shadow-soft sm:p-6",
                      c.dark ? "border-navy bg-navy text-white" : "border-line bg-white",
                    )}
                  >
                    <span className={cn("text-[11px] font-bold tracking-[0.14em] uppercase", c.dark ? "text-sand" : "text-clay")}>{c.label}</span>
                    <span className="mt-3 font-display text-lg font-bold leading-snug tracking-tight break-words">{c.title}</span>
                    {c.sub && <span className={cn("mt-1.5 text-sm", c.dark ? "text-white/70" : "text-muted-ink")}>{c.sub}</span>}
                    {c.link && (
                      <span className={cn("mt-2 text-sm transition-transform group-hover:translate-x-1", c.dark ? "text-white/80" : "text-muted-ink")}>{c.link}</span>
                    )}
                  </a>
                </HoverLift>
              </StaggerItem>
            ))}
          </Stagger>
          <Reveal delay={0.2} className="relative min-h-[300px] flex-1 overflow-hidden rounded-[28px] border border-line stripes">
            <iframe
              title="Map showing Versatile Academy in Palmerston, Mutare"
              src="https://www.openstreetmap.org/export/embed.html?bbox=32.6385%2C-18.9805%2C32.6715%2C-18.9575&layer=mapnik"
              className="absolute inset-0 size-full grayscale-[0.85] sepia-[0.25] contrast-[0.95]"
              loading="lazy"
            />
            <div className="pointer-events-none absolute inset-0 bg-cream/10" />
            <MotionDiv
              initial={{ y: -30, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 260, damping: 12, delay: 0.5 }}
              className="pointer-events-none absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-full flex-col items-center"
            >
              <span className="rounded-full bg-navy px-4 py-2 text-[13px] font-bold whitespace-nowrap text-white shadow-float">Versatile Academy</span>
              <span className="relative mt-3 flex size-4">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-clay opacity-60" />
                <span className="relative inline-flex size-4 rounded-full border-[3px] border-white bg-clay" />
              </span>
            </MotionDiv>
          </Reveal>
        </div>
      </Container>
    </>
  );
}
