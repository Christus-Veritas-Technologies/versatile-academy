import type { Metadata } from "next";
import { HoverLift, MotionDiv, Parallax, Reveal, Stagger, StaggerItem } from "@/components/motion";
import { LogoMark } from "@/components/site/logo";
import { Photo } from "@/components/site/photo";
import { Container, Eyebrow, SectionHeading } from "@/components/site/section-heading";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "About us",
  description: "First Class Academy was founded with one aim: to give every child a first class education and a real shot at university.",
};

const timeline = [
  { year: "2005", body: "Mr and Mrs Mutsongodza open First Class Academy on the Mutare–Chimanimani Road.", dot: "bg-clay" },
  { year: "2019", body: "First Class High School, our boarding sister school, opens in Fern Valley.", dot: "bg-navy" },
  { year: "2024", body: "45 candidates score three straight As in the November ZIMSEC A Level exams.", dot: "bg-navy" },
  { year: "2026", body: "The online results portal opens for parents and students.", dot: "bg-sand" },
];

// TODO(brand): replace with what the school's own crest and name stand for.
const meaning = [
  { title: "First in care", body: "Every child known by name, and followed up the moment they start to slip." },
  { title: "Class by class", body: "Small classes where teaching is personal, not one lesson for forty faces." },
  { title: "Character", body: "Discipline, integrity and service, taught alongside the syllabus." },
  { title: "Onward", body: "Our promise to every family: a clear road to university and beyond." },
];

const values = ["Discipline", "Integrity", "Excellence", "Curiosity", "Service"];

// TODO(brand): add the school head and deputies, and real photos.
const leaders = [
  { name: "Mr Stephen G. Mutsongodza", role: "Founder & Director", initials: "SM" },
  { name: "Mrs Tracey Mutsongodza", role: "Co-founder", initials: "TM" },
];

export default function AboutPage() {
  return (
    <>
      <Container className="pt-12 sm:pt-16">
        <div className="grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-16">
          <SectionHeading as="h1" eyebrow="About us" title={["A school where every student gets a ", { em: "first class" }, " education."]} />
          <Reveal delay={0.4}>
            <p className="text-lg leading-relaxed text-muted-ink">
              We opened with one aim: to give every child who walks through our gate a first class education and a real shot at university.
            </p>
          </Reveal>
        </div>
        <MotionDiv
          initial={{ clipPath: "inset(12% 8% 12% 8% round 40px)", opacity: 0.4 }}
          animate={{ clipPath: "inset(0% 0% 0% 0% round 40px)", opacity: 1 }}
          transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
          className="mt-12 sm:mt-14"
        >
          <Parallax className="aspect-[4/3] rounded-[32px] stripes sm:aspect-[2/1] sm:rounded-[40px]" offset={50}>
            <Photo src="/images/about-wide.jpg" alt={`The ${SITE.name} school building`} priority className="size-full rounded-none" sizes="100vw" />
          </Parallax>
        </MotionDiv>
      </Container>

      {/* STORY */}
      <Container className="pt-24 sm:pt-32">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <SectionHeading eyebrow="Our story" title={["Founded in ", { em: "2005." }]} titleClassName="lg:!text-[52px]" />
          <Reveal delay={0.15} className="space-y-5 text-lg leading-relaxed">
            <p className="text-navy">
              First Class Academy opened its doors in January 2005, founded by Mr and Mrs Mutsongodza on the Mutare–Chimanimani Road in Sakubva. From the start the
              belief was simple: any child can get to university if someone takes the time to teach them properly.
            </p>
            <p className="text-muted-ink">
              Today we are part of the {SITE.group}, teaching ZIMSEC and Cambridge from Form 1 to Upper Sixth. Our motto
              hasn&apos;t changed: {SITE.motto.toLowerCase()}, carrying you over and beyond.
            </p>
          </Reveal>
        </div>

        <div className="relative mt-16 sm:mt-20">
          <MotionDiv
            aria-hidden
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
            className="absolute top-[5px] right-0 left-0 hidden h-px origin-left bg-line-strong md:block"
          />
          <Stagger className="grid gap-8 border-l border-line-strong pl-6 md:grid-cols-4 md:border-l-0 md:pl-0" stagger={0.15} amount={0.5}>
            {timeline.map((t) => (
              <StaggerItem key={t.year} className="relative">
                <span className={cn("absolute top-1 -left-[30px] size-[11px] rounded-full md:static md:block", t.dot)} />
                <div className="font-display text-[34px] font-bold tracking-[-0.03em] md:mt-6 sm:text-[40px]">{t.year}</div>
                <p className="mt-2 max-w-[260px] text-[15px] leading-relaxed text-muted-ink">{t.body}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </Container>

      {/* WHAT FIRST CLASS MEANS */}
      <Container className="pt-24 sm:pt-32">
        <Reveal className="grid gap-8 rounded-[32px] border border-line bg-white p-4 sm:p-6 lg:grid-cols-[400px_minmax(0,1fr)] lg:gap-16 lg:rounded-[40px]">
          <div className="grid place-items-center rounded-[28px] bg-[#eef2f9] p-6 sm:p-10">
            <MotionDiv
              initial={{ rotate: -10, scale: 0.85, opacity: 0 }}
              whileInView={{ rotate: 0, scale: 1, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 120, damping: 14 }}
              whileHover={{ rotate: 3, scale: 1.03 }}
              className="rounded-full shadow-float"
            >
              <LogoMark size={260} className="max-w-full" />
            </MotionDiv>
          </div>
          <div className="px-2 pb-6 sm:px-4 lg:py-10 lg:pr-12">
            <Eyebrow>Our name</Eyebrow>
            <h2 className="mt-4 font-display text-[34px] font-bold leading-[1.05] tracking-[-0.035em] sm:text-[44px]">
              &ldquo;First Class&rdquo; is <span className="accent-serif block text-clay">a promise we keep.</span>
            </h2>
            <Stagger className="mt-10 grid gap-8 sm:grid-cols-2">
              {meaning.map((c) => (
                <StaggerItem key={c.title}>
                  <div className="font-display text-xl font-bold tracking-tight">{c.title}</div>
                  <p className="mt-2 text-[15px] leading-relaxed text-muted-ink">{c.body}</p>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </Reveal>
      </Container>

      {/* MISSION / VISION / VALUES */}
      <section className="mt-24 px-2 sm:mt-32 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-[1360px] rounded-[32px] bg-navy py-16 sm:rounded-[40px] sm:py-24">
          <Container className="lg:px-[80px]">
            <div className="grid gap-4 lg:grid-cols-2">
              <Reveal x={-30} y={0} className="rounded-[28px] border border-navy-line bg-navy-soft p-8 sm:p-11">
                <div className="text-xs font-bold tracking-[0.14em] text-sand uppercase">Mission</div>
                <p className="mt-6 font-display text-[26px] font-semibold leading-[1.2] tracking-[-0.02em] text-white sm:text-[32px]">
                  To give every student the knowledge, character and guidance they need to earn a place at university.
                </p>
              </Reveal>
              <Reveal x={30} y={0} delay={0.1} className="rounded-[28px] bg-sand p-8 text-white sm:p-11">
                <div className="text-xs font-bold tracking-[0.14em] uppercase">Vision</div>
                <p className="mt-6 font-display text-[26px] font-semibold leading-[1.2] tracking-[-0.02em] sm:text-[32px]">
                  To be the school families trust most to prepare their children for <span className="font-serif font-normal italic">university and beyond.</span>
                </p>
              </Reveal>
            </div>
            <div className="mt-16 flex flex-col justify-between gap-3 sm:mt-20 sm:flex-row sm:items-end">
              <h2 className="font-display text-[40px] font-bold tracking-[-0.04em] text-white sm:text-5xl">Our values</h2>
              <p className="text-[#aebbdc]">Five words we hold ourselves to, every day.</p>
            </div>
            <Stagger className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5" stagger={0.1}>
              {values.map((v, i) => (
                <StaggerItem key={v} className={cn(i === 4 && "col-span-2 sm:col-span-1")}>
                  <HoverLift className="group rounded-[24px] border border-navy-line px-6 py-6 transition-colors duration-500 hover:border-sand hover:bg-sand">
                    <div className="font-mono text-xs text-sand transition-colors group-hover:text-white/80">0{i + 1}</div>
                    <div className="mt-6 font-display text-[22px] font-bold text-white transition-colors">{v}</div>
                  </HoverLift>
                </StaggerItem>
              ))}
            </Stagger>
          </Container>
        </div>
      </section>

      {/* LEADERSHIP */}
      <Container className="pt-24 sm:pt-32">
        <SectionHeading eyebrow="Leadership" title={["The people who ", { em: "lead FCA." }]} />
        <Stagger className="mt-12 grid gap-x-4 gap-y-8 sm:grid-cols-2 sm:gap-5 lg:max-w-[880px]">
          {leaders.map((l) => (
            <StaggerItem key={l.name}>
              <div className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-[24px] bg-navy sm:rounded-[32px]">
                <div aria-hidden className="absolute -top-16 -right-16 size-48 rounded-full bg-sand/25 blur-2xl" />
                <span className="relative font-display text-[72px] font-bold tracking-[-0.04em] text-white sm:text-[96px]">{l.initials}</span>
              </div>
              <div className="mt-5 font-display text-lg font-bold tracking-tight sm:text-xl">{l.name}</div>
              <div className="mt-1 text-sm text-muted-ink">{l.role}</div>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>
    </>
  );
}
