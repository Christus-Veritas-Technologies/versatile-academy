import Link from "next/link";
import { Reveal } from "@/components/motion";
import { Button, ButtonKnob } from "@/components/ui/button";
import { FOOTER, SITE, soon } from "@/lib/site";
import { Logo } from "./logo";
import { WordmarkReveal } from "./wordmark";

export function CtaBand() {
  return (
    <section className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-[120px]">
      <Reveal y={40} className="relative overflow-hidden rounded-[32px] bg-navy px-6 py-16 text-center sm:rounded-[40px] sm:px-12 sm:py-[104px]">
        <div aria-hidden className="pointer-events-none absolute -top-40 left-1/2 h-[420px] w-[680px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(230_57_70/0.38),transparent)] blur-2xl" />
        <div aria-hidden className="pointer-events-none absolute -right-24 -bottom-40 size-[340px] rounded-full border border-white/10 sm:size-[420px]" />
        <div aria-hidden className="pointer-events-none absolute -right-4 -bottom-40 size-[260px] rounded-full border border-white/10 sm:size-[340px]" />
        <div className="relative">
          <div className="eyebrow justify-center text-sand">
            <span className="h-0.5 w-5 bg-sand" />
            Admissions 2027
          </div>
          <h2 className="mx-auto mt-5 max-w-[720px] font-display text-[40px] font-bold leading-[1.02] tracking-[-0.045em] text-white sm:text-[64px]">
            Give your child a <span className="accent-serif text-sand">first class</span> start.
          </h2>
          <p className="mx-auto mt-6 max-w-[560px] text-base leading-relaxed text-[#c5d0ea] sm:text-lg">
            Form 1 and Lower Sixth places for 2027 are filling up. Come and see the school, meet our teachers and ask us anything.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild variant="sand" size="lg" className="w-full pr-6 sm:w-auto">
              <Link href="/admissions">
                Start your application
                <ButtonKnob tone="navy" />
              </Link>
            </Button>
            <Button asChild variant="ghostLight" size="lg" className="w-full sm:w-auto">
              <Link href="/contact?topic=School%20tour">Book a school tour</Link>
            </Button>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="relative">
      <CtaBand />
      <div className="relative -mt-24 overflow-hidden bg-white px-4 pt-40 sm:mx-8 sm:-mt-32 sm:rounded-t-[40px] sm:px-8 sm:pt-48 lg:mx-10 lg:px-[80px]">
        <div className="mx-auto max-w-[1200px]">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
            <div>
              <Logo size={56} />
              <p className="mt-5 max-w-[340px] text-[15px] leading-relaxed text-muted-ink">
                A secondary school taking students from Form 1 to Upper Sixth and on to university. {SITE.tagline}
              </p>
              {SITE.facebook && (
              <a
                href={SITE.facebook}
                target="_blank"
                rel="noreferrer"
                className="mt-6 inline-flex items-center gap-2 rounded-full border border-line-strong px-4 py-2 text-[13px] font-semibold text-navy transition hover:border-navy hover:bg-navy hover:text-white"
              >
                <svg viewBox="0 0 24 24" className="size-3.5" fill="currentColor" aria-hidden><path d="M14 8.5V6.6c0-.8.5-1.1 1-1.1h2.4V2.1L14.2 2C10.9 2 10.2 4.4 10.2 6v2.5H8v3.6h2.2V22H14v-9.9h2.9l.4-3.6H14z" /></svg>
                Facebook · {SITE.name}
              </a>
              )}
            </div>
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
              {FOOTER.map((col) => (
                <div key={col.title}>
                  <div className="font-display text-base font-bold text-navy">{col.title}</div>
                  <ul className="mt-4 space-y-3 text-[15px] text-muted-ink">
                    {col.links.map((l) => (
                      <li key={l.label}>
                        <Link href={l.href} className="relative transition-colors hover:text-clay">
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <div className="col-span-2 sm:col-span-1">
                <div className="font-display text-base font-bold text-navy">Contact</div>
                <ul className="mt-4 space-y-3 text-[15px] text-muted-ink">
                  {SITE.address && (
                    <li>
                      <a href={SITE.mapsHref || undefined} target="_blank" rel="noreferrer" className="hover:text-clay">
                        {SITE.address}
                      </a>
                    </li>
                  )}
                  {SITE.phone && (
                    <li>
                      <a href={SITE.phoneHref} className="hover:text-clay">
                        {SITE.phone}
                      </a>
                    </li>
                  )}
                  {SITE.email && (
                    <li>
                      <a href={`mailto:${SITE.email}`} className="break-all hover:text-clay">
                        {SITE.email}
                      </a>
                    </li>
                  )}
                </ul>
              </div>
            </div>
          </div>
          <div className="mt-16 flex flex-col gap-4 border-t border-line py-7 text-sm text-subtle sm:flex-row sm:items-center sm:justify-between">
            <span>© {2026} {SITE.name}. All rights reserved.</span>
            <div className="flex flex-wrap gap-5">
              {["Privacy policy", "Terms of use", "Safeguarding"].map((l) => (
                <Link key={l} href={soon(l)} className="underline underline-offset-4 hover:text-clay">
                  {l}
                </Link>
              ))}
            </div>
          </div>
        </div>
        <WordmarkReveal />
      </div>
    </footer>
  );
}
