import { Check } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { CountUp, HoverLift, MotionDiv, Reveal, Stagger, StaggerItem } from "@/components/motion";
import { Container, SectionHeading } from "@/components/site/section-heading";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonKnob } from "@/components/ui/button";
import { SITE, soon } from "@/lib/site";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Admissions 2027",
  description: "Joining First Class Academy in four steps. Form 1 and Lower Sixth applications for 2027 are open.",
};

const dates = [
  { label: "Form 1 applications open", date: "1 Sep 2026" },
  { label: "Form 1 applications close", date: "18 Dec 2026" },
  { label: "Form 1 entrance test", date: "9 Jan 2027", highlight: true },
  { label: "Term 1 begins", date: "13 Jan 2027" },
  { label: "Lower Sixth applications", date: "Feb 2027" },
  { label: "Lower Sixth begins", date: "Mar 2027" },
];
const steps = [
  { n: "01", tag: "Online", title: "Apply online", body: "Fill in the form and upload the documents listed below. It takes about 15 minutes." },
  { n: "02", tag: "On campus", title: "Entrance exam", body: "English, Maths and General Knowledge. It takes about two and a half hours." },
  { n: "03", tag: "30 minutes", title: "Family interview", body: "A relaxed chat with the student and a parent, on the same day as the test." },
  { n: "04", tag: "Welcome", title: "Offer & enrolment", body: "Accept your place, pay the acceptance fee and collect your uniform list.", dark: true },
];
const requirements = [
  { cls: "Form 1", age: "12 – 13", req: "Grade 7 results, 12 units or better" },
  { cls: "Lower Sixth", age: "16 – 17", req: "Five O Level passes, including English and Maths" },
  { cls: "Forms 2 – 4", age: "13 – 16", req: "Transfers, when a place is available" },
];
const bring = ["Birth certificate", "Last two school reports", "Two passport photographs", "Transfer letter, if applicable", "Grade 7 or O Level result slip"];
const faqs = [
  {
    q: "When can my child join?",
    a: "Most students join Form 1 in January, or Lower Sixth in March once O Level results are out. We also take transfers into Forms 2 to 4 whenever a place opens up.",
  },
  {
    q: "What's in the entrance test?",
    a: "Three short papers: English, Mathematics and General Knowledge, set at Grade 7 level for Form 1 applicants. It takes about two and a half hours, and there's nothing to buy or prepare beyond a pen, pencil and calculator.",
  },
  {
    q: "Can we visit the school before applying?",
    a: "Yes, please do. We run school tours most weekday mornings and an open day on Saturday 12 December. Book a slot through the contact page or call the admissions office.",
  },
  {
    q: "Do you offer school transport?",
    a: "We run morning and afternoon buses on routes across the city and the surrounding suburbs. Ask the office for the current routes and termly fee.",
  },
  {
    q: "How do parents follow their child's progress?",
    a: "Every parent gets a login to the online results portal. Marks, teacher comments and downloadable report cards go up at the end of every term, and we send an SMS when they're ready.",
  },
];

export default function AdmissionsPage() {
  return (
    <>
      <Container className="grid items-start gap-12 pt-12 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_480px] lg:gap-16">
        <div className="lg:pt-6">
          <SectionHeading as="h1" eyebrow="Admissions 2027" title={["Joining FCA in ", { em: "four steps." }]} />
          <Reveal delay={0.4}>
            <p className="mt-7 max-w-[520px] text-lg leading-relaxed text-muted-ink">
              We take new students into Form 1 and Lower Sixth each year, and into other forms when a place opens up. Most families hear back within three weeks.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="pr-6">
                <Link href="/contact?topic=Admissions">
                  Start application
                  <ButtonKnob />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href={soon("2027 prospectus download")}>Download prospectus</Link>
              </Button>
            </div>
          </Reveal>
        </div>
        <MotionDiv
          initial={{ opacity: 0, y: 40, rotate: 1.5 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
          className="rounded-[28px] border border-line bg-white p-5 shadow-float sm:p-7"
        >
          <div className="flex items-center justify-between px-2">
            <div className="font-display text-2xl font-bold tracking-tight">Key dates</div>
            <Badge variant="mint" className="gap-1.5">
              <span className="size-1.5 animate-pulse rounded-full bg-mint-ink" />
              Open now
            </Badge>
          </div>
          <div className="mt-4">
            {dates.map((d, i) => (
              <MotionDiv
                key={d.label}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 + i * 0.07 }}
                className={cn(
                  "flex items-center justify-between gap-4 px-2 py-4 text-[15px]",
                  d.highlight ? "my-1 rounded-2xl bg-sand-wash px-3 font-semibold" : "border-b border-line last:border-0",
                )}
              >
                <span className={d.highlight ? "text-navy" : "text-muted-ink"}>{d.label}</span>
                <span className="shrink-0 font-bold">{d.date}</span>
              </MotionDiv>
            ))}
          </div>
        </MotionDiv>
      </Container>

      {/* STEPS */}
      <Container id="steps" className="scroll-mt-32 pt-20 sm:pt-28">
        <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" stagger={0.12}>
          {steps.map((s) => (
            <StaggerItem key={s.n}>
              <HoverLift
                className={cn(
                  "group h-full rounded-[28px] border p-7 transition-shadow duration-500 hover:shadow-lift",
                  s.dark ? "border-navy bg-navy text-white" : "border-line bg-white",
                )}
              >
                <div className="flex items-start justify-between">
                  <span className="font-display text-[52px] font-bold leading-none tracking-[-0.04em] text-sand transition-transform duration-500 group-hover:-translate-y-1">
                    {s.n}
                  </span>
                  <span className={cn("pt-2 text-[13px]", s.dark ? "text-white/70" : "text-subtle")}>{s.tag}</span>
                </div>
                <h3 className="mt-12 font-display text-2xl font-bold tracking-tight">{s.title}</h3>
                <p className={cn("mt-3 text-[15px] leading-relaxed", s.dark ? "text-[#c5d0ea]" : "text-muted-ink")}>{s.body}</p>
              </HoverLift>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>

      {/* REQUIREMENTS */}
      <Container id="requirements" className="scroll-mt-32 pt-24 sm:pt-32">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-5">
          <div>
            <SectionHeading eyebrow="Requirements" title={["Entry ", { em: "points." }]} />
            <Reveal className="mt-10 overflow-hidden rounded-[28px] border border-line bg-white">
              <div className="hidden grid-cols-[1.1fr_0.8fr_2fr] gap-4 border-b border-line px-7 py-4 text-[11px] font-bold tracking-[0.12em] text-subtle uppercase sm:grid">
                <span>Class</span>
                <span>Typical age</span>
                <span>Requirement</span>
              </div>
              {requirements.map((r) => (
                <div
                  key={r.cls}
                  className="grid gap-1 border-b border-line px-6 py-5 transition-colors last:border-0 hover:bg-cream sm:grid-cols-[1.1fr_0.8fr_2fr] sm:items-center sm:gap-4 sm:px-7 sm:py-6"
                >
                  <span className="font-display text-xl font-bold">{r.cls}</span>
                  <span className="text-sm text-muted-ink sm:text-[15px]">
                    <span className="sm:hidden">Ages </span>
                    {r.age}
                  </span>
                  <span className="text-[15px] text-ink-soft">{r.req}</span>
                </div>
              ))}
            </Reveal>
          </div>
          <Reveal delay={0.15} className="self-end rounded-[28px] bg-sand p-7 text-white sm:p-9 lg:mt-24">
            <h3 className="font-display text-[28px] font-bold tracking-tight">What to bring</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-white/85">Upload copies with your application, then bring the originals on test day.</p>
            <Stagger className="mt-6 space-y-3.5" stagger={0.07}>
              {bring.map((b) => (
                <StaggerItem key={b} className="flex items-center gap-3 font-semibold">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white text-clay">
                    <Check className="size-3.5" strokeWidth={3} />
                  </span>
                  {b}
                </StaggerItem>
              ))}
            </Stagger>
          </Reveal>
        </div>
      </Container>

      {/* FEES */}
      <Container id="fees" className="scroll-mt-32 pt-20 sm:pt-28">
        <Reveal className="relative overflow-hidden rounded-[32px] bg-navy p-8 sm:p-12 lg:flex lg:items-center lg:justify-between lg:gap-12 lg:px-16">
          <div aria-hidden className="absolute -top-20 -right-10 size-64 rounded-full bg-sand/10 blur-3xl" />
          <div className="relative max-w-[620px]">
            <div className="text-xs font-bold tracking-[0.14em] text-sand uppercase">Fees &amp; scholarships</div>
            <h2 className="mt-4 font-display text-[30px] font-bold leading-[1.1] tracking-[-0.03em] text-white sm:text-[40px]">
              Merit scholarships cover up to <CountUp value={50} suffix="%" className="text-sand" /> of tuition.
            </h2>
            <p className="mt-4 leading-relaxed text-[#c5d0ea]">
              Fees are charged per term in US dollars. Scholarships are based on the entrance test, so there&apos;s nothing extra to apply for.
            </p>
          </div>
          <div className="relative mt-8 flex flex-col gap-3 sm:flex-row lg:mt-0 lg:shrink-0">
            <Button asChild variant="sand" size="lg">
              <Link href={soon("Fee schedule (PDF)")}>Fee schedule (PDF)</Link>
            </Button>
            <Button asChild variant="ghostLight" size="lg">
              <Link href="/contact?topic=Fees%20%26%20payments">Scholarship details</Link>
            </Button>
          </div>
        </Reveal>
      </Container>

      {/* FAQ */}
      <Container id="faqs" className="scroll-mt-32 pt-24 sm:pt-32">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.2fr)] lg:gap-16">
          <div>
            <SectionHeading eyebrow="FAQs" title={["Questions parents ", { em: "ask." }]} titleClassName="lg:!text-[52px]" />
            <Reveal delay={0.2}>
              <p className="mt-6 max-w-[360px] leading-relaxed text-muted-ink">
                Can&apos;t find what you need? Call the admissions office any weekday between 8 am and 4 pm.
              </p>
              {SITE.phone && (
                <a href={SITE.phoneHref} className="mt-4 inline-block font-display text-xl font-bold text-clay hover:underline">
                  {SITE.phone}
                </a>
              )}
            </Reveal>
          </div>
          <Reveal delay={0.1}>
            <Accordion type="single" collapsible defaultValue="faq-0" className="space-y-3">
              {faqs.map((f, i) => (
                <AccordionItem key={f.q} value={`faq-${i}`}>
                  <AccordionTrigger>{f.q}</AccordionTrigger>
                  <AccordionContent>{f.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </Reveal>
        </div>
      </Container>
    </>
  );
}
