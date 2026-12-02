import Link from "next/link";

export function Announcement() {
  return (
    <div className="relative overflow-hidden bg-navy-deep text-[13px] text-[#e4e6f1] sm:text-sm">
      <div className="mx-auto flex min-h-11 max-w-[1440px] flex-wrap items-center justify-center gap-x-3.5 gap-y-1 px-4 py-2 text-center">
        <span className="rounded-full bg-sand px-2.5 py-1 text-[11px] font-bold tracking-[0.08em] text-navy-deep">2027</span>
        <span>Form 1 and Lower Sixth applications for 2027 are open.</span>
        <Link
          href="/admissions"
          className="group font-semibold text-sand underline underline-offset-[3px] transition-colors hover:text-white"
        >
          Apply by 18 December <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
        </Link>
      </div>
    </div>
  );
}
