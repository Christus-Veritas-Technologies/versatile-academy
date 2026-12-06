import { ArrowRight, Quote } from "lucide-react";
import Link from "next/link";
import { CountUp, HoverLift, MotionDiv, MotionSpan, Parallax, Reveal, Stagger, StaggerItem, WordReveal } from "@/components/motion";
import { HeroCollage } from "@/components/site/hero-collage";
import { Photo } from "@/components/site/photo";
import { Container, Eyebrow, SectionHeading } from "@/components/site/section-heading";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonKnob } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const programmes = [
  {
    tag: "Form 1 – 2",
    ages: "Ages 12-14",
    title: "Junior Forms",
    body: "A broad start across the sciences, languages and humanities, plus the study habits that carry students through O Level.",
    img: "/images/prog-junior.jpg",
    href: "/academics#junior",
  },
  {
    tag: "Form 3 – 4",
    ages: "Ages 14-16",
    title: "O Level",
    body: "Sciences, Commercials or Arts, with ZIMSEC past-paper practice built into every single term.",
    img: "/images/prog-olevel.jpg",
    href: "/academics#olevel",
  },
  {
    tag: "Sixth Form",
    ages: "Ages 16-18",
    title: "A Level",
    body: "Three subjects studied in depth, in small classes, with real help choosing a university course.",
    img: "/images/prog-alevel.jpg",
    href: "/academics#alevel",
    dark: true,
  },
];

const reasons = [
  { n: "01", title: "Small classes", body: "Never more than 25 in a class, so nobody gets lost at the back of the room." },
  { n: "02", title: "Specialist teachers", body: "Qualified teachers who know the ZIMSEC syllabus inside out." },
  { n: "03", title: "Progress you can see", body: "Marks and teacher comments go up on the results portal at the end of every term." },
  { n: "04", title: "University guidance", body: "Help choosing A Level subjects, university courses and scholarships, from Form 3." },
];

// Results as reported by The Herald for the November 2024 ZIMSEC session, plus school programmes.
const achievers = [
  { name: "15+ points club", score: 59, unit: "students", level: "A Level", detail: "Candidates who scored 15 points or more in November 2024", img: "/images/prog-alevel.jpg" },
  { name: "Honouring high fliers", score: 0, unit: "Annual", level: "Ceremony", detail: "Every year we celebrate the learners who top their exams", img: "/images/hero-lab.jpg", text: true },
  { name: "Medical school scholarships", score: 0, unit: "UZ", level: "Scholarship", detail: "Top students sponsored to study medicine at the University of Zimbabwe", img: "/images/acad-alevel.jpg", text: true },
  { name: "University tours", score: 0, unit: "MSUAS", level: "Excursion", detail: "Educational visits, like our 2025 tour of Manicaland State University", img: "/images/prog-olevel.jpg", text: true },
];

// TODO(brand): replace with real quotes from First Class Academy families.
const testimonials = [
  {
    quote: "Our son was so shy when he started Form 1. Six years later he was a prefect and finished his A Levels with 13 points. We hardly recognise him.",
    name: "Mrs. C. Moyo",
    role: "Parent, Upper Sixth",
  },
  {
    quote: "The teachers really know the children. When my daughter was battling with Physics, her teacher phoned me that same week and set up extra lessons.",
    name: "Mr. F. Mutasa",
    role: "Parent, Form 3",
    featured: true,
  },
  {
    quote: "Past papers every week for two years. By the time I sat my A Levels, nothing in that exam room surprised me.",
    name: "Tatenda M.",
    role: "Former student, 15 points",
  },
];

export default function HomePage() {
  return (
    <>
      {/* HERO */}
      <Container className="grid items-center gap-12 pt-10 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,600px)] lg:gap-16">
        <div>
          <MotionDiv
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="inline-flex items-center gap-2.5 rounded-full border border-[#dfe5f0] bg-white py-1.5 pr-4 pl-1.5 text-[13px] font-semibold sm:text-sm"
          >
            <span className="rounded-full bg-navy px-3 py-1 text-xs tracking-[0.06em] text-white">Form 1 – Upper 6</span>
            ZIMSEC &amp; Cambridge
          </MotionDiv>
          <WordReveal
            parts={["A ", { text: "first class", className: "accent-serif text-clay !text-[1.12em]" }, " education starts here."]}
            delay={0.25}
            className="mt-7 font-display text-[52px] font-bold leading-[0.95] tracking-[-0.045em] text-navy sm:text-[76px] xl:text-[92px]"
          />
          <Reveal delay={0.6} y={16}>
            <p className="mt-7 max-w-[540px] text-lg leading-relaxed text-muted-ink sm:text-xl">
              We&apos;re a secondary school where teachers know every student by name. From Form 1 to Upper Sixth, we help young people work hard, do well in their ZIMSEC
              exams and head off to university ready.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="pr-6">
                <Link href="/admissions">
                  Apply for admission
                  <ButtonKnob />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/portal/login">Check results</Link>
              </Button>
            </div>
            <div className="mt-12 flex max-w-[540px] items-center gap-4 border-t border-line-strong pt-7">
              <div className="flex size-14 shrink-0 flex-col items-center justify-center gap-0.5 rounded-2xl bg-sand-soft leading-none">
                <span className="text-[10px] font-bold tracking-[0.12em] text-clay">JAN</span>
                <span className="font-display text-[22px] font-bold">9</span>
              </div>
              <div>
                <div className="font-bold">Next Form 1 entrance test</div>
                <div className="mt-0.5 text-[15px] text-muted-ink">Saturday, 9 January 2027 · 8:00 am on campus</div>
              </div>
            </div>
          </Reveal>
        </div>
        <HeroCollage />
      </Container>

      {/* STATS */}
      <Container className="mt-16 sm:mt-[72px]">
        <Stagger className="grid grid-cols-2 overflow-hidden rounded-[28px] border border-line bg-white lg:grid-cols-4">
          {[
            { v: 2005, label: "Year founded", plain: true },
            { v: 45, label: "Students with three straight As, 2024" },
            { v: 59, label: "A Level candidates on 15+ points, 2024", clay: true },
            { v: 6, label: "Forms, from Form 1 to Upper Sixth" },
          ].map((s, i) => (
            <StaggerItem
              key={s.label}
              className={cn(
                "px-5 py-7 sm:px-9 sm:py-[34px]",
                i % 2 === 1 && "border-l border-line",
                i >= 2 && "border-t border-line lg:border-t-0",
                i === 2 && "lg:border-l",
              )}
            >
              <div className={cn("font-display text-[40px] font-bold leading-none tracking-[-0.04em] sm:text-[52px]", s.clay && "text-clay")}>
                {s.plain ? s.v : <CountUp value={s.v} />}
              </div>
              <div className="mt-2.5 text-sm text-muted-ink sm:text-[15px]">{s.label}</div>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>

      {/* PROGRAMMES */}
      <Container className="pt-24 sm:pt-[136px]">
        <div className="grid items-end gap-6 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-16">
          <SectionHeading eyebrow="Programmes" title={["Three stages. ", { em: "One clear path." }]} />
          <Reveal delay={0.2}>
            <p className="text-lg leading-relaxed text-muted-ink">
              From the first week of Form 1 to the last A Level paper, each stage builds on the one before. The goal stays the same: a confident young person with a university
              place.
            </p>
          </Reveal>
        </div>
        <Stagger className="mt-14 grid gap-5 md:grid-cols-3">
          {programmes.map((p) => (
            <StaggerItem key={p.title}>
              <HoverLift className="h-full">
                <Link
                  href={p.href}
                  className={cn(
                    "group flex h-full flex-col rounded-[32px] border p-3 transition-shadow duration-500 hover:shadow-lift",
                    p.dark ? "border-navy bg-navy text-white" : "border-line bg-white",
                  )}
                >
                  <Photo src={p.img} alt={p.title} dark={p.dark} className="aspect-[16/11] rounded-[24px]" sizes="(max-width: 768px) 100vw, 33vw" />
                  <div className="flex flex-1 flex-col px-4 pt-6 pb-4 sm:px-5">
                    <div className="flex items-center gap-3">
                      <Badge variant={p.dark ? "sandStrong" : "sand"}>{p.tag}</Badge>
                      <span className={cn("text-[13px]", p.dark ? "text-white/60" : "text-subtle")}>{p.ages}</span>
                    </div>
                    <h3 className="mt-5 font-display text-[30px] font-bold tracking-[-0.03em]">{p.title}</h3>
                    <p className={cn("mt-3 flex-1 text-[15px] leading-relaxed", p.dark ? "text-[#c5d0ea]" : "text-muted-ink")}>{p.body}</p>
                    <div className={cn("mt-6 flex items-center justify-between border-t pt-5", p.dark ? "border-white/15" : "border-line")}>
                      <span className="text-[15px] font-semibold">Explore programme</span>
                      <span
                        className={cn(
                          "grid size-10 place-items-center rounded-full border transition-all duration-300 group-hover:-rotate-45",
                          p.dark ? "border-sand bg-sand text-white" : "border-line-strong group-hover:border-navy group-hover:bg-navy group-hover:text-white",
                        )}
                      >
                        <ArrowRight className="size-4" />
                      </span>
                    </div>
                  </div>
                </Link>
              </HoverLift>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>

      {/* WHY FIRST CLASS */}
      <section className="mt-24 px-2 sm:mt-[136px] sm:px-6 lg:px-10">
        <div className="mx-auto max-w-[1360px] overflow-hidden rounded-[32px] bg-navy py-16 sm:rounded-[40px] sm:py-24">
          <Container className="grid gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:px-[80px]">
            <div>
              <SectionHeading tone="dark" eyebrow="Why First Class" title={["Built to get students into university, ", { em: "and ready for it." }]} titleClassName="!text-[38px] sm:!text-5xl" />
              <Reveal delay={0.2}>
                <p className="mt-7 max-w-[440px] text-lg leading-relaxed text-[#c5d0ea]">
                  We keep classes small, we follow up quickly when a student starts to slip, and we talk to parents often. None of it is complicated, and it works.
                </p>
              </Reveal>
              <Reveal delay={0.3} className="mt-10">
                <Parallax className="aspect-[4/3] rounded-[28px] stripes-dark">
                  <Photo src="/images/why-teacher.jpg" alt="A teacher working with a small group" dark className="size-full rounded-none" />
                </Parallax>
              </Reveal>
            </div>
            <Stagger className="grid content-start gap-4 sm:grid-cols-2">
              {reasons.map((r) => (
                <StaggerItem key={r.n}>
                  <HoverLift className="group h-full rounded-[28px] border border-navy-line bg-navy-soft p-7 transition-colors duration-500 hover:border-sand/50 sm:min-h-[260px]">
                    <span className="grid size-12 place-items-center rounded-full bg-sand text-sm font-bold text-white transition-transform duration-500 group-hover:rotate-[360deg]">
                      {r.n}
                    </span>
                    <h3 className="mt-10 font-display text-2xl font-bold tracking-[-0.02em] text-white sm:mt-14">{r.title}</h3>
                    <p className="mt-3 text-[15px] leading-relaxed text-[#aebbdc]">{r.body}</p>
                  </HoverLift>
                </StaggerItem>
              ))}
            </Stagger>
          </Container>
        </div>
      </section>

      {/* ACHIEVERS */}
      <Container className="pt-24 sm:pt-[136px]">
        <div className="grid items-end gap-6 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-16">
          <SectionHeading eyebrow="Results · ZIMSEC" title={["Where standards ", { em: "are set." }]} />
          <Reveal delay={0.2}>
            <p className="text-lg leading-relaxed text-muted-ink">
              Every November our Form 4 and Upper Sixth students sit their ZIMSEC exams. Our results have made First Class Academy one of Mutare&apos;s leading schools.
            </p>
          </Reveal>
        </div>
        <div className="mt-14 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
          <Reveal className="flex flex-col rounded-[32px] bg-navy p-3 text-white">
            <Photo src="/images/why-teacher.jpg" alt="First Class Academy A Level students" dark className="aspect-[4/4.3] rounded-[26px]" sizes="(max-width: 1024px) 100vw, 40vw">
              <MotionDiv
                initial={{ scale: 0.6, rotate: -12, opacity: 0 }}
                whileInView={{ scale: 1, rotate: 0, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ type: "spring", stiffness: 200, damping: 14, delay: 0.3 }}
                className="absolute top-4 right-4 flex flex-col items-center rounded-[20px] bg-sand px-5 py-3 text-white"
              >
                <span className="font-display text-[40px] font-bold leading-none tracking-tight">45</span>
                <span className="mt-1 text-[10px] font-bold tracking-[0.14em]">STUDENTS</span>
              </MotionDiv>
            </Photo>
            <div className="px-5 pt-7 pb-6">
              <div className="text-[11px] font-bold tracking-[0.14em] text-sand uppercase">ZIMSEC A Level · November 2024</div>
              <div className="mt-3 font-display text-[32px] font-bold tracking-[-0.03em]">Three straight As</div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                <span className="text-[15px] text-[#c5d0ea]">45 of our candidates scored A in all three subjects</span>
                <div className="flex gap-1.5">
                  {["A", "A", "A"].map((g, i) => (
                    <MotionSpan
                      key={i}
                      initial={{ y: 12, opacity: 0 }}
                      whileInView={{ y: 0, opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.5 + i * 0.12 }}
                      className="grid size-9 place-items-center rounded-lg bg-sand text-sm font-bold text-white"
                    >
                      {g}
                    </MotionSpan>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
          <Stagger className="grid gap-5 sm:grid-cols-2">
            {achievers.map((a) => (
              <StaggerItem key={a.name}>
                <HoverLift className="h-full rounded-[28px] border border-line bg-white p-2.5 transition-shadow duration-500 hover:shadow-soft">
                  <Photo src={a.img} alt={a.name} className="aspect-[16/10] rounded-[22px]" sizes="(max-width: 640px) 100vw, 25vw" />
                  <div className="px-3.5 pt-5 pb-4">
                    <div className="flex items-center justify-between">
                      <span className="font-display text-[34px] font-bold leading-none tracking-tight text-clay">
                        {a.text ? a.unit : <CountUp value={a.score} />}
                        {!a.text && a.unit && <span className="ml-1.5 text-lg">{a.unit}</span>}
                      </span>
                      <Badge variant="sand">{a.level}</Badge>
                    </div>
                    <div className="mt-3 font-display text-xl font-bold tracking-tight">{a.name}</div>
                    <div className="mt-1 text-sm text-muted-ink">{a.detail}</div>
                  </div>
                </HoverLift>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </Container>

      {/* TESTIMONIALS */}
      <Container className="pt-24 sm:pt-[136px]">
        <SectionHeading eyebrow="From our families" title={["What parents and alumni ", { em: "tell us." }]} />
        <Stagger className="mt-14 grid gap-5 md:grid-cols-3">
          {testimonials.map((t) => (
            <StaggerItem key={t.name}>
              <HoverLift
                className={cn(
                  "flex h-full flex-col rounded-[28px] border p-8 sm:p-9",
                  t.featured ? "border-sand-wash bg-sand-wash md:-translate-y-0" : "border-line bg-white",
                )}
              >
                <Quote className={cn("size-7 rotate-180", t.featured ? "text-clay" : "text-sand")} fill="currentColor" strokeWidth={0} />
                <p className="mt-7 flex-1 text-lg leading-relaxed text-navy">{t.quote}</p>
                <div className="mt-8 flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-full bg-navy font-display text-sm font-bold text-sand">
                    {t.name.replace(/^(Mrs?\.|Mr\.)\s/, "").split(" ").map((w) => w[0]).join("")}
                  </span>
                  <div>
                    <div className="text-[15px] font-bold">{t.name}</div>
                    <div className="text-sm text-muted-ink">{t.role}</div>
                  </div>
                </div>
              </HoverLift>
            </StaggerItem>
          ))}
        </Stagger>
        <Reveal className="mt-10 flex justify-center">
          <Eyebrow className="text-subtle">
            <Link href="/about" className="hover:text-clay">
              Read our story →
            </Link>
          </Eyebrow>
        </Reveal>
      </Container>
    </>
  );
}
