import { Check } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { HoverLift, MotionDiv, Reveal, Stagger, StaggerItem } from "@/components/motion";
import { ProgrammeJump } from "@/components/site/programme-jump";
import { Photo } from "@/components/site/photo";
import { Container, SectionHeading } from "@/components/site/section-heading";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonKnob } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Academics",
  description: "The ZIMSSEC curriculum from Form 1 to Upper Sixth, taught in small classes by teachers who love their subjects.",
};

const junior = ["English Language", "Mathematics", "Combined Science", "Heritage Studies", "Geography", "History", "Shona / Ndebele", "Computer Science", "Agriculture"];
const streams = [
  { title: "Sciences", body: "Physics, Chemistry, Biology, Geography" },
  { title: "Arts", body: "Literature in English, History, Shona, FRS" },
  { title: "Commercials", body: "Accounting, Commerce, Economics, Business Enterprise" },
];
const aLevel = [
  "Past-paper practice every week",
  "Mock exams every term, marked like ZIMSSEC",
  "Help with university and scholarship applications",
  "Leadership roles as prefects and club captains",
];
const day = [
  { t: "7:30", title: "Arrival & assembly", body: "Registration and morning address" },
  { t: "8:00", title: "Core lessons", body: "English, Mathematics and sciences" },
  { t: "10:30", title: "Short break", body: "Snacks and outdoor time" },
  { t: "10:50", title: "Options & practicals", body: "Lab work and elective subjects" },
  { t: "14:00", title: "Clubs & sport", body: "Debate, robotics, football and more", tone: "sand" },
  { t: "15:30", title: "Supervised study", body: "Homework with teachers on hand", tone: "navy" },
];
const clubs = [
  { name: "Debate & Public Speaking", day: "Tue", img: "/images/club-debate.jpg" },
  { name: "Robotics & Coding", day: "Wed", img: "/images/club-robotics.jpg" },
  { name: "Football & Athletics", day: "Mon · Thu", img: "/images/club-football.jpg" },
  { name: "Choir & Marimba", day: "Fri", img: "/images/club-marimba.jpg" },
  { name: "Drama Society", day: "Thu", img: "/images/club-drama.jpg" },
  { name: "Science & Maths Olympiad", day: "Wed", img: "/images/club-science.jpg" },
];
const sample = [
  { s: "Mathematics", ca: 28, ex: 66, t: 94 },
  { s: "English Language", ca: 24, ex: 56, t: 80 },
  { s: "Physics", ca: 22, ex: 52, t: 74 },
];

export default function AcademicsPage() {
  return (
    <>
      <Container className="pt-12 sm:pt-16">
        <div className="grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-16">
          <SectionHeading as="h1" eyebrow="Academics" title={["Rigorous teaching, ", { em: "personal" }, " attention."]} />
          <Reveal delay={0.4}>
            <p className="text-lg leading-relaxed text-muted-ink">
              We follow the ZIMSSEC curriculum from Form 1 to Upper Sixth, taught in small classes by teachers who love their subjects.
            </p>
            <ProgrammeJump />
          </Reveal>
        </div>
      </Container>

      <Container className="mt-12 space-y-5 sm:mt-16">
        {/* Junior */}
        <Reveal id="junior" className="grid scroll-mt-32 gap-8 rounded-[32px] border border-line bg-white p-3 sm:p-4 lg:grid-cols-2 lg:gap-14 lg:rounded-[40px]">
          <Photo src="/images/acad-junior.jpg" alt="A Form 1 class discussion" className="aspect-[4/3] lg:aspect-auto lg:min-h-[440px]" sizes="(max-width: 1024px) 100vw, 50vw" />
          <div className="self-center px-3 pb-6 sm:px-5 lg:py-12 lg:pr-10">
            <div className="flex items-center gap-3 text-sm">
              <span className="font-mono text-clay">01</span>
              <Badge variant="sand">Form 1 – 2</Badge>
              <span className="text-subtle">Ages 12–14</span>
            </div>
            <h2 className="mt-5 font-display text-[40px] font-bold tracking-[-0.04em] sm:text-[48px]">Junior Forms</h2>
            <p className="mt-4 text-[17px] leading-relaxed text-muted-ink">
              Two years for students to find their feet. They take a wide range of subjects, learn to manage their time, and start to work out what they enjoy and where they
              shine.
            </p>
            <div className="mt-8 text-xs font-bold tracking-[0.14em] uppercase">Core subjects</div>
            <Stagger className="mt-4 flex flex-wrap gap-2" stagger={0.04}>
              {junior.map((s) => (
                <StaggerItem key={s}>
                  <span className="inline-block rounded-full bg-[#f1ece2] px-3.5 py-2 text-sm font-medium transition-colors hover:bg-sand-soft">{s}</span>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </Reveal>

        {/* O Level */}
        <Reveal id="olevel" className="grid scroll-mt-32 gap-8 rounded-[32px] border border-line bg-white p-3 sm:p-4 lg:grid-cols-2 lg:gap-14 lg:rounded-[40px]">
          <div className="order-2 self-center px-3 pb-6 sm:px-5 lg:order-1 lg:py-12 lg:pl-10">
            <div className="flex items-center gap-3 text-sm">
              <span className="font-mono text-clay">02</span>
              <Badge variant="sand">Form 3 – 4</Badge>
              <span className="text-subtle">Ages 14–16</span>
            </div>
            <h2 className="mt-5 font-display text-[40px] font-bold tracking-[-0.04em] sm:text-[48px]">O Level</h2>
            <p className="mt-4 text-[17px] leading-relaxed text-muted-ink">
              Students pick their O Level subjects at the start of Form 3 and sit ZIMSSEC exams at the end of Form 4. Everyone takes English and Maths, and most write eight to
              ten subjects.
            </p>
            <Stagger className="mt-8 grid gap-3 sm:grid-cols-3">
              {streams.map((s) => (
                <StaggerItem key={s.title}>
                  <HoverLift className="h-full rounded-[20px] bg-[#f4efe6] p-5">
                    <div className="font-display text-lg font-bold">{s.title}</div>
                    <p className="mt-2 text-sm leading-relaxed text-muted-ink">{s.body}</p>
                  </HoverLift>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
          <Photo src="/images/acad-olevel.jpg" alt="A chemistry practical" className="order-1 aspect-[4/3] lg:order-2 lg:aspect-auto lg:min-h-[460px]" sizes="(max-width: 1024px) 100vw, 50vw" />
        </Reveal>

        {/* A Level */}
        <Reveal id="alevel" className="grid scroll-mt-32 gap-8 rounded-[32px] bg-navy p-3 text-white sm:p-4 lg:grid-cols-2 lg:gap-14 lg:rounded-[40px]">
          <Photo src="/images/acad-alevel.jpg" alt="An A Level class" dark className="aspect-[4/3] lg:aspect-auto lg:min-h-[440px]" sizes="(max-width: 1024px) 100vw, 50vw" />
          <div className="self-center px-3 pb-6 sm:px-5 lg:py-12 lg:pr-10">
            <div className="flex items-center gap-3 text-sm">
              <span className="font-mono text-sand">03</span>
              <Badge variant="sandStrong">Sixth Form</Badge>
              <span className="text-white/60">Lower &amp; Upper Sixth</span>
            </div>
            <h2 className="mt-5 font-display text-[40px] font-bold tracking-[-0.04em] sm:text-[48px]">A Level</h2>
            <p className="mt-4 text-[17px] leading-relaxed text-[#c9cde0]">
              Three subjects, studied in depth over two years in classes of 15 or fewer. Each subject is graded A to E, for a top score of 15 points.
            </p>
            <Stagger className="mt-8 grid gap-5 sm:grid-cols-2">
              {aLevel.map((a) => (
                <StaggerItem key={a} className="flex items-start gap-3">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-sand text-navy">
                    <Check className="size-3.5" strokeWidth={3} />
                  </span>
                  <span className="text-[15px] font-medium">{a}</span>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </Reveal>
      </Container>

      {/* SCHOOL DAY */}
      <Container className="pt-24 sm:pt-32">
        <div className="grid items-end gap-6 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-16">
          <SectionHeading eyebrow="The school day" title={["A day at ", { em: "VA." }]} />
          <Reveal delay={0.2}>
            <p className="text-lg leading-relaxed text-muted-ink">Mornings are for lessons. Afternoons are for clubs, sport and quiet study with a teacher close by.</p>
          </Reveal>
        </div>
        <Stagger className="no-scrollbar -mx-4 mt-12 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0 lg:grid lg:grid-cols-6 lg:gap-0 lg:overflow-hidden lg:rounded-[28px] lg:border lg:border-line lg:bg-white">
          {day.map((d, i) => (
            <StaggerItem
              key={d.t}
              className={cn(
                "group w-[230px] shrink-0 snap-start rounded-[24px] border border-line p-6 transition-colors duration-500 lg:w-auto lg:rounded-none lg:border-0 lg:p-7",
                i > 0 && "lg:border-l lg:border-line",
                d.tone === "sand" ? "bg-sand-wash" : d.tone === "navy" ? "bg-navy text-white" : "bg-white hover:bg-cream",
              )}
            >
              <div className="font-display text-[30px] font-bold tracking-[-0.03em]">{d.t}</div>
              <div className={cn("mt-4 h-0.5 w-7 transition-all duration-500 group-hover:w-14", d.tone === "sand" ? "bg-clay" : "bg-sand")} />
              <div className="mt-5 font-bold">{d.title}</div>
              <div className={cn("mt-1.5 text-sm leading-relaxed", d.tone === "navy" ? "text-[#b9bed6]" : "text-muted-ink")}>{d.body}</div>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>

      {/* CLUBS */}
      <Container id="clubs" className="scroll-mt-32 pt-24 sm:pt-32">
        <SectionHeading eyebrow="Beyond the classroom" title={["Clubs that build ", { em: "confidence." }]} />
        <Stagger className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {clubs.map((c) => (
            <StaggerItem key={c.name}>
              <HoverLift className="rounded-[28px] border border-line bg-white p-2.5">
                <Photo src={c.img} alt={c.name} className="aspect-[16/9] rounded-[22px]" sizes="(max-width: 640px) 100vw, 33vw" />
                <div className="flex items-center justify-between gap-3 px-4 py-5">
                  <span className="font-display text-xl font-bold tracking-tight">{c.name}</span>
                  <span className="shrink-0 text-sm text-subtle">{c.day}</span>
                </div>
              </HoverLift>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>

      {/* ASSESSMENT */}
      <Container className="pt-24 sm:pt-32">
        <Reveal className="grid items-center gap-10 rounded-[32px] bg-sand-wash p-6 sm:p-12 lg:grid-cols-2 lg:gap-16 lg:rounded-[40px] lg:p-16">
          <div>
            <SectionHeading eyebrow="Assessment" title={["Clear reporting, ", { em: "every term." }]} titleClassName="!text-[38px] sm:!text-[52px]" />
            <p className="mt-6 text-lg leading-relaxed text-ink-soft">
              Every subject is marked out of 100: 30 for continuous assessment during the term and 70 for the end-of-term exam. Parents see the marks and teacher comments on the
              results portal as soon as they&apos;re released.
            </p>
            <Button asChild size="lg" className="mt-8 pr-6">
              <Link href="/portal/login">
                Open results portal
                <ButtonKnob />
              </Link>
            </Button>
          </div>
          <MotionDiv
            initial={{ opacity: 0, y: 40, rotate: 2 }}
            whileInView={{ opacity: 1, y: 0, rotate: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-[28px] bg-white p-5 shadow-float sm:p-8"
          >
            <div className="flex items-center justify-between">
              <div className="font-display text-xl font-bold">Term 3 · Form 3</div>
              <Badge variant="mint">Published</Badge>
            </div>
            <div className="mt-6 grid grid-cols-[1fr_44px_52px_52px] gap-2 border-b border-line pb-3 text-[11px] font-bold tracking-[0.1em] text-subtle uppercase sm:grid-cols-[1fr_60px_60px_60px]">
              <span>Subject</span>
              <span>CA</span>
              <span>Exam</span>
              <span>Total</span>
            </div>
            {sample.map((r, i) => (
              <MotionDiv
                key={r.s}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.4 + i * 0.15 }}
                className="grid grid-cols-[1fr_44px_52px_52px] items-center gap-2 border-b border-line py-4 text-[15px] last:border-0 sm:grid-cols-[1fr_60px_60px_60px]"
              >
                <span className="font-semibold">{r.s}</span>
                <span className="text-muted-ink">{r.ca}</span>
                <span className="text-muted-ink">{r.ex}</span>
                <span className="font-display text-lg font-bold">{r.t}</span>
              </MotionDiv>
            ))}
          </MotionDiv>
        </Reveal>
      </Container>
    </>
  );
}
