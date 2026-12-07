"use client";

import { motion } from "framer-motion";
import { ArrowLeft, Printer } from "lucide-react";
import Link from "next/link";
import { EASE } from "@/components/motion";
import { DownloadReportButton } from "@/components/pdf/download-report-button";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useResults, useSelection } from "@/hooks/use-portal";
import { fmtDate, ordinalSuffix } from "@/lib/portal-types";
import { LogoMark } from "@/components/site/logo";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";
import { GradeChip } from "./grade-chip";
import { signature } from "./results-view";

export function ReportCardView() {
  const { studentId, termId, set, children, terms } = useSelection();
  const q = useResults(studentId, termId);

  if (!q.data) {
    if (q.isError) return <p className="text-center text-clay">{(q.error as Error).message}</p>;
    return <Skeleton className="mx-auto h-[1100px] max-w-[900px] rounded-[20px]" />;
  }
  const d = q.data;
  const s = d.summary;

  return (
    <div>
      <div className="no-print mx-auto mb-5 flex max-w-[900px] flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button asChild variant="ghost" className="w-fit">
          <Link href={`/portal/results?student=${d.student.id}&term=${d.term.id}`}>
            <ArrowLeft /> Back to results
          </Link>
        </Button>
        <div className="flex flex-wrap gap-2">
          {(children.data?.length ?? 0) > 1 && (
            <Select value={d.student.id} onValueChange={(v) => set({ student: v })}>
              <SelectTrigger aria-label="Student">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {children.data!.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.firstName} · {c.formLabel}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <Select value={d.term.id} onValueChange={(v) => set({ term: v })}>
            <SelectTrigger aria-label="Term">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {terms.data?.map((t) => (
                <SelectItem key={t.id} value={t.id}>
                  {t.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" className="h-11" onClick={() => window.print()}>
            <Printer /> Print
          </Button>
          <DownloadReportButton studentId={d.student.id} termId={d.term.id} />
        </div>
      </div>

      <motion.article
        key={`${d.student.id}-${d.term.id}`}
        initial={{ opacity: 0, y: 30, rotateX: 8 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 0.8, ease: EASE }}
        style={{ transformPerspective: 1200 }}
        className="report-sheet mx-auto max-w-[900px] overflow-hidden rounded-[20px] bg-white shadow-lift print:max-w-none print:rounded-none print:shadow-none"
      >
        <div className="h-3 bg-navy" />
        <div className="h-1 bg-sand" />
        <div className="px-5 py-8 sm:px-12 sm:py-10">
          <header className="flex flex-col gap-6 border-b-2 border-navy pb-8 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4 sm:gap-5">
              <LogoMark size={84} className="!size-16 sm:!size-[84px]" />
              <div>
                <div className="font-display text-2xl font-bold tracking-tight sm:text-[32px]">{SITE.name}</div>
                <div className="mt-1 text-[11px] font-bold tracking-[0.16em] text-clay uppercase">{SITE.motto}</div>
                <div className="mt-2 text-xs text-muted-ink sm:text-sm">
                  {SITE.address} · {SITE.phone}
                </div>
              </div>
            </div>
            <div className="sm:text-right">
              <div className="text-[11px] font-bold tracking-[0.16em] text-clay uppercase">End of term report</div>
              <div className="mt-1 font-display text-[30px] font-bold tracking-[-0.03em] sm:text-[38px]">
                Term {d.term.number}, {d.term.year}
              </div>
              <div className="text-xs text-muted-ink">Report no. {d.reportNo}</div>
            </div>
          </header>

          <section className="mt-8 grid grid-cols-[88px_1fr] gap-5 sm:grid-cols-[120px_1fr] sm:gap-8">
            <div className="grid aspect-[4/5] place-items-end rounded-2xl stripes p-2 text-center">
              <span className="w-full font-mono text-[10px] text-subtle">student photo</span>
            </div>
            <dl className="grid grid-cols-1 gap-x-6 gap-y-4 min-[480px]:grid-cols-2 lg:grid-cols-3">
              {[
                ["Student", d.student.name, true],
                ["Admission no.", d.student.admissionNo],
                ["Form", `${d.student.formLabel} · Class ${d.student.className}`],
                ["Class teacher", d.student.classTeacher],
                ["Days present", s.daysPresent !== null ? `${s.daysPresent} of ${s.schoolDays}` : "—"],
                ["Date issued", d.comments ? fmtDate(d.comments.issuedOn) : "—"],
              ].map(([k, v, big]) => (
                <div key={k as string}>
                  <dt className="text-[10px] font-bold tracking-[0.14em] text-subtle uppercase">{k}</dt>
                  <dd className={cn("mt-1", big ? "font-display text-xl font-bold" : "text-[15px] font-medium")}>{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              { l: "Average", v: `${s.average}`, u: "%", dark: true },
              { l: "Position in class", v: `${s.position}${ordinalSuffix(s.position)}`, u: `of ${s.classSize}` },
              { l: "Total marks", v: String(s.totalMarks), u: `/ ${s.maxMarks}` },
              { l: "Subjects passed", v: String(s.passed), u: `of ${s.subjects}` },
            ].map((t) => (
              <div key={t.l} className={cn("rounded-2xl p-4 sm:p-5", t.dark ? "bg-navy text-white" : "bg-[#eef2f9]")}>
                <div className={cn("text-xs", t.dark ? "text-white/70" : "text-muted-ink")}>{t.l}</div>
                <div className="mt-2 font-display text-[30px] font-bold leading-none tracking-tight">
                  {t.v}
                  <span className={cn("ml-1 font-sans text-sm font-normal", t.dark ? "text-white/70" : "text-muted-ink")}>{t.u}</span>
                </div>
              </div>
            ))}
          </section>

          <section className="mt-8 overflow-x-auto rounded-2xl border border-line">
            <table className="w-full min-w-[680px] text-sm">
              <thead className="bg-navy text-left text-[10px] tracking-[0.12em] text-white uppercase">
                <tr>
                  {["Subject", "CA /30", "Exam /70", "Total", "Grade", "Class avg", "Teacher's remark", "Initials"].map((h) => (
                    <th key={h} className="px-4 py-3.5 font-bold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {d.results.map((r, i) => (
                  <tr key={r.subject} className={cn("border-t border-line", i % 2 === 1 && "bg-[#f7f9fc]")}>
                    <td className="px-4 py-3 font-semibold">{r.subject}</td>
                    <td className="px-4 py-3 tabular-nums">{r.ca}</td>
                    <td className="px-4 py-3 tabular-nums">{r.exam}</td>
                    <td className="px-4 py-3 font-display text-base font-bold tabular-nums">{r.total}</td>
                    <td className="px-4 py-3">
                      <GradeChip grade={r.grade} className="size-6 text-xs" />
                    </td>
                    <td className="px-4 py-3 text-subtle tabular-nums">{r.classAverage}</td>
                    <td className="px-4 py-3 text-ink-soft">{r.teacherRemark}</td>
                    <td className="px-4 py-3 font-mono text-xs text-subtle">{r.initials}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {d.comments && (
            <section className="mt-8 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-line p-5">
                <div className="text-[10px] font-bold tracking-[0.14em] text-clay uppercase">Class teacher&apos;s comment</div>
                <p className="mt-3 text-sm leading-relaxed">{d.comments.classTeacher.text}</p>
                <div className="mt-5 inline-block border-b border-navy pr-8 pb-1 font-serif text-2xl italic">{signature(d.comments.classTeacher.by)}</div>
              </div>
              <div className="relative rounded-2xl border border-line p-5">
                <div className="text-[10px] font-bold tracking-[0.14em] text-clay uppercase">School head&apos;s comment</div>
                <p className="mt-3 pr-20 text-sm leading-relaxed">{d.comments.head.text}</p>
                <div className="mt-5 flex items-end justify-between">
                  <div className="inline-block border-b border-navy pr-8 pb-1 font-serif text-2xl italic">{signature(d.comments.head.by)}</div>
                  <span className="text-xs text-subtle">{d.comments.head.by}</span>
                </div>
                <motion.div
                  initial={{ scale: 2, opacity: 0, rotate: -40 }}
                  animate={{ scale: 1, opacity: 1, rotate: -14 }}
                  transition={{ delay: 0.8, type: "spring", stiffness: 260, damping: 16 }}
                  className="absolute top-5 right-5 grid size-[78px] place-items-center rounded-full border-2 border-dashed border-clay text-center text-[10px] leading-tight font-bold tracking-[0.12em] text-clay uppercase"
                >
                  School
                  <br />
                  stamp
                </motion.div>
              </div>
            </section>
          )}

          <footer className="mt-10 flex flex-col gap-2 border-t border-line pt-5 text-xs text-subtle sm:flex-row sm:justify-between">
            <span>Grading: A 75–100 · B 65–74 · C 50–64 · D 40–49 · E 30–39 · U 0–29</span>
            <span>Next term begins {fmtDate(d.nextTerm.startsOn)}</span>
          </footer>
        </div>
      </motion.article>
    </div>
  );
}
