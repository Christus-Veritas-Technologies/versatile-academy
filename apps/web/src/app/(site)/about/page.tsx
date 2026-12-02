import type { Metadata } from "next";
import Image from "next/image";
import { HoverLift, MotionDiv, Parallax, Reveal, Stagger, StaggerItem } from "@/components/motion";
import { Photo } from "@/components/site/photo";
import { Container, Eyebrow, SectionHeading } from "@/components/site/section-heading";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "About us",
  description: "Founded in Palmerston, Mutare in 2009 with one aim: to give every child a real shot at university.",
};

const timeline = [
  { year: "2009", body: "Opens its doors to 40 Form 1 students.", dot: "bg-clay" },
  { year: "2014", body: "Our first Form 4 class sits ZIMSSEC O Level.", dot: "bg-navy" },
  { year: "2019", body: "Sixth Form opens and A Level classes begin.", dot: "bg-navy" },
  { year: "2026", body: "New science laboratories and the online results portal open.", dot: "bg-sand" },
];

const crest = [
  { title: "The key", body: "Knowledge, handed on with care by teachers and parents." },
  { title: "The open book", body: "A love of reading that grows beyond the classroom." },
  { title: "The student", body: "Every child at the centre, thoughtful and ready to learn." },
  { title: "VA for Varsity", body: "Our promise to every family: a clear road to university." },
];

const values = ["Discipline", "Integrity", "Excellence", "Curiosity", "Service"];

const leaders = [
  { name: "Mrs. Rumbidzai Chiweshe", role: "School Head", img: "/images/lead-chiweshe.jpg" },
  { name: "Mr. Tafadzwa Ncube", role: "Deputy Head, Academics", img: "/images/lead-ncube.jpg" },
  { name: "Mrs. Sibongile Dube", role: "Deputy Head, Pastoral Care", img: "/images/lead-dube.jpg" },
  { name: "Mr. Blessing Marufu", role: "Head of Sixth Form", img: "/images/lead-maruta.jpg" },
];

export default function AboutPage() {
  return (
    <>
      <Container className="pt-12 sm:pt-16">
        <div className="grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-16">
          <SectionHeading as="h1" eyebrow="About us" title={["A school that hands every student ", { em: "the key." }]} />
          <Reveal delay={0.4}>
            <p className="text-lg leading-relaxed text-muted-ink">
              We opened in Palmerston, Mutare with one aim: to give every child who walks through our gate a real shot at university. Where learning is evidently real.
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
            <Photo src="/images/about-wide.jpg" alt="The Versatile Academy school building" priority className="size-full rounded-none" sizes="100vw" />
          </Parallax>
        </MotionDiv>
      </Container>

      {/* STORY */}
      <Container className="pt-24 sm:pt-32">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <SectionHeading eyebrow="Our story" title={["Founded on a ", { em: "simple idea." }]} titleClassName="lg:!text-[52px]" />
          <Reveal delay={0.15} className="space-y-5 text-lg leading-relaxed">
            <p className="text-navy">
              We started with forty Form 1 students, a handful of teachers and a few borrowed classrooms. What we did have was a belief that any child can get to university if
              someone takes the time to teach them properly.
            </p>
            <p className="text-muted-ink">
              Today we teach from Form 1 to Upper Sixth. Classes are still small, teachers still know every student by name, and the promise on our crest hasn&apos;t changed: VA
              for Varsity.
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

      {/* CREST */}
      <Container className="pt-24 sm:pt-32">
        <Reveal className="grid gap-8 rounded-[32px] border border-line bg-white p-4 sm:p-6 lg:grid-cols-[400px_minmax(0,1fr)] lg:gap-16 lg:rounded-[40px]">
          <div className="grid place-items-center rounded-[28px] bg-[#f4efe6] p-6 sm:p-10">
            <MotionDiv
              initial={{ rotate: -10, scale: 0.85, opacity: 0 }}
              whileInView={{ rotate: 0, scale: 1, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 120, damping: 14 }}
              whileHover={{ rotate: 3, scale: 1.03 }}
              className="overflow-hidden rounded-[28px] shadow-soft"
            >
              <Image src="/logo-512.jpg" alt="The Versatile Academy crest" width={420} height={420} className="size-full max-w-[320px] object-cover" />
            </MotionDiv>
          </div>
          <div className="px-2 pb-6 sm:px-4 lg:py-10 lg:pr-12">
            <Eyebrow>Our crest</Eyebrow>
            <h2 className="mt-4 font-display text-[34px] font-bold leading-[1.05] tracking-[-0.035em] sm:text-[44px]">
              Every part of our logo <span className="accent-serif block text-clay">means something.</span>
            </h2>
            <Stagger className="mt-10 grid gap-8 sm:grid-cols-2">
              {crest.map((c) => (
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
              <Reveal x={30} y={0} delay={0.1} className="rounded-[28px] bg-sand p-8 sm:p-11">
                <div className="text-xs font-bold tracking-[0.14em] uppercase">Vision</div>
                <p className="mt-6 font-display text-[26px] font-semibold leading-[1.2] tracking-[-0.02em] sm:text-[32px]">
                  To be the school families trust most to prepare their children for <span className="font-serif font-normal italic">varsity and beyond.</span>
                </p>
              </Reveal>
            </div>
            <div className="mt-16 flex flex-col justify-between gap-3 sm:mt-20 sm:flex-row sm:items-end">
              <h2 className="font-display text-[40px] font-bold tracking-[-0.04em] text-white sm:text-5xl">Our values</h2>
              <p className="text-[#b9bed6]">Five words we hold ourselves to, every day.</p>
            </div>
            <Stagger className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5" stagger={0.1}>
              {values.map((v, i) => (
                <StaggerItem key={v} className={cn(i === 4 && "col-span-2 sm:col-span-1")}>
                  <HoverLift className="group rounded-[24px] border border-navy-line px-6 py-6 transition-colors duration-500 hover:border-sand hover:bg-sand">
                    <div className="font-mono text-xs text-sand transition-colors group-hover:text-navy">0{i + 1}</div>
                    <div className="mt-6 font-display text-[22px] font-bold text-white transition-colors group-hover:text-navy">{v}</div>
                  </HoverLift>
                </StaggerItem>
              ))}
            </Stagger>
          </Container>
        </div>
      </section>

      {/* LEADERSHIP */}
      <Container className="pt-24 sm:pt-32">
        <SectionHeading eyebrow="Leadership" title={["The people who ", { em: "lead VA." }]} />
        <Stagger className="mt-12 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-5 lg:grid-cols-4">
          {leaders.map((l) => (
            <StaggerItem key={l.name}>
              <Photo src={l.img} alt={l.name} className="aspect-[3/4] rounded-[24px] sm:rounded-[32px]" sizes="(max-width: 1024px) 50vw, 25vw" />
              <div className="mt-5 font-display text-lg font-bold tracking-tight sm:text-xl">{l.name}</div>
              <div className="mt-1 text-sm text-muted-ink">{l.role}</div>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>
    </>
  );
}
