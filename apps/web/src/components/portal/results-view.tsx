"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, TrendingDown, TrendingUp } from "lucide-react";
import Link from "next/link";
import { CountUp, EASE } from "@/components/motion";
import { DownloadReportButton } from "@/components/pdf/download-report-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useResults, useSelection } from "@/hooks/use-portal";
import { fmtDate, ordinalSuffix, type ResultsResponse } from "@/lib/portal-types";
import { cn } from "@/lib/utils";
import { barTone, GradeChip } from "./grade-chip";
import { initials } from "./user-menu";

export function ResultsSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
      <div className="space-y-4">
        <Skeleton className="h-[380px] rounded-[28px]" />
        <Skeleton className="h-[300px] rounded-[28px]" />
      </div>
      <div className="space-y-4">
        <Skeleton className="h-24" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-[130px] rounded-[24px]" />
          ))}
        </div>
        <Skeleton className="h-[560px] rounded-[28px]" />
      </div>
    </div>
  );
}

export function ResultsView() {
  const { studentId, termId, set, children, terms } = useSelection();
  const results = useResults(studentId, termId);

  if (children.isLoading || terms.isLoading || (results.isLoading && !results.data)) return <ResultsSkeleton />;

  if (children.data && children.data.length === 0) {
    return (
      <EmptyState title="No students linked yet" body="Your account isn't linked to any students. Contact the school office and we'll connect your child's record." />
    );
  }
  if (results.isError || !results.data) {
    return <EmptyState title="Results unavailable" body={(results.error as Error)?.message ?? "We couldn't load these results."} />;
  }

  const d = results.data;
  const years = [...new Set((terms.data ?? []).map((t) => t.year))];
  const termsForYear = (terms.data ?? []).filter((t) => t.year === d.term.year);

  return (
    <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
      <aside className="order-2 space-y-4 lg:order-1">
        <StudentCard d={d} />
        <GradingKey d={d} />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="relative overflow-hidden rounded-[28px] bg-navy p-6 text-white"
        >
          <div aria-hidden className="absolute -top-10 -right-10 size-32 rounded-full bg-sand/15 blur-2xl" />
          <div className="text-[11px] font-bold tracking-[0.14em] text-sand uppercase">Next term</div>
          <div className="mt-3 font-display text-2xl font-bold leading-tight tracking-tight">
            {d.nextTerm.label} begins {fmtDate(d.nextTerm.startsOn, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </div>
          <p className="mt-2 text-sm text-white/70">{d.nextTerm.note}</p>
        </motion.div>
      </aside>

      <section className="order-1 min-w-0 lg:order-2">
        <div className="flex flex-wrap items-center gap-2 text-sm text-subtle">
          <span>Results</span>/<span>{d.term.year}</span>/<span className="font-semibold text-navy">Term {d.term.number}</span>
          {d.term.publishedAt && (
            <Badge variant="mint" className="ml-1">
              Published {fmtDate(d.term.publishedAt, { day: "numeric", month: "short", year: "numeric" })}
            </Badge>
          )}
        </div>
        <div className="mt-3 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <h1 className="font-display text-[40px] font-bold leading-none tracking-[-0.04em] sm:text-[52px]">
            Term {d.term.number} <span className="accent-serif text-clay">results</span>
          </h1>
          <div className="flex flex-wrap items-center gap-2">
            <Select value={String(d.term.year)} onValueChange={(y) => set({ term: terms.data?.find((t) => t.year === Number(y))?.id })}>
              <SelectTrigger aria-label="Year">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {years.map((y) => (
                  <SelectItem key={y} value={String(y)}>
                    {y}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={d.term.id} onValueChange={(t) => set({ term: t })}>
              <SelectTrigger aria-label="Term">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {termsForYear.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    Term {t.number}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button asChild variant="outline" className="h-11">
              <Link href={`/portal/report-cards?student=${d.student.id}&term=${d.term.id}`}>View report card</Link>
            </Button>
            <DownloadReportButton studentId={d.student.id} termId={d.term.id} label="Download report" />
          </div>
        </div>

        {(children.data?.length ?? 0) > 1 && (
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-sm text-subtle">Viewing</span>
            {children.data!.map((c) => {
              const active = c.id === d.student.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => set({ student: c.id })}
                  className={cn(
                    "flex items-center gap-2 rounded-full border py-1 pr-4 pl-1 text-sm font-semibold transition",
                    active ? "border-navy bg-white text-navy shadow-soft" : "border-line-strong bg-transparent text-ink-soft hover:bg-white",
                  )}
                >
                  <span className={cn("grid size-7 place-items-center rounded-full text-[10px] font-bold", active ? "bg-sand text-white" : "bg-[#e2e8f3]")}>
                    {initials(`${c.firstName} ${c.lastName}`)}
                  </span>
                  {c.firstName} · {c.formLabel}
                </button>
              );
            })}
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={`${d.student.id}-${d.term.id}`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            <Kpis d={d} />
            <ResultsTable d={d} />
            {d.comments && (
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {[
                  { label: "Class teacher's comment", c: d.comments.classTeacher },
                  { label: "School head's comment", c: d.comments.head },
                ].map(({ label, c }) => (
                  <div key={label} className="flex flex-col rounded-[24px] border border-line bg-white p-6 sm:p-7">
                    <div className="text-[11px] font-bold tracking-[0.14em] text-clay uppercase">{label}</div>
                    <p className="mt-4 flex-1 text-[17px] leading-relaxed text-navy">{c.text}</p>
                    <div className="mt-6 flex items-end justify-between gap-3 border-t border-line pt-4">
                      <span className="font-serif text-2xl italic">{signature(c.by)}</span>
                      <span className="text-right text-xs text-subtle">
                        {c.by} · {fmtDate(d.comments!.issuedOn, { day: "numeric", month: "short", year: "numeric" })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </section>
    </div>
  );
}

export const signature = (by: string) => {
  const parts = by.replace(/^(Mrs?\.|Mr\.|Ms\.)\s+/, "").split(" ");
  return `${parts[0]?.[0]}. ${parts[parts.length - 1]}`;
};

function StudentCard({ d }: { d: ResultsResponse }) {
  const rows = [
    ["Admission no.", d.student.admissionNo],
    ["Class teacher", d.student.classTeacher],
    ["Year", String(d.term.year)],
    ["Students in class", String(d.student.classSize)],
  ];
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="rounded-[28px] border border-line bg-white p-6">
      <div className="flex items-center gap-4 lg:block">
        <motion.div
          initial={{ scale: 0.6, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 14 }}
          className="grid size-20 shrink-0 place-items-center rounded-full border-[5px] border-sand bg-navy font-display text-2xl font-bold text-sand lg:size-28 lg:text-3xl"
        >
          {initials(d.student.name)}
        </motion.div>
        <div>
          <div className="font-display text-2xl font-bold tracking-tight lg:mt-5 lg:text-[28px]">{d.student.name}</div>
          <div className="mt-2 flex gap-2">
            <Badge>{d.student.formLabel}</Badge>
            <Badge variant="sand">Class {d.student.className}</Badge>
          </div>
        </div>
      </div>
      <dl className="mt-6 divide-y divide-line border-t border-line text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-3 py-3.5">
            <dt className="text-muted-ink">{k}</dt>
            <dd className="text-right font-bold">{v}</dd>
          </div>
        ))}
      </dl>
    </motion.div>
  );
}

function GradingKey({ d }: { d: ResultsResponse }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="rounded-[28px] border border-line bg-white p-6">
      <div className="font-display text-xl font-bold">Grading key</div>
      <div className="mt-4 space-y-2.5">
        {d.gradingKey.map((g) => (
          <div key={g.grade} className="flex items-center gap-3 text-sm">
            <GradeChip grade={g.grade} />
            <span className="flex-1">{g.label}</span>
            <span className="text-subtle tabular-nums">
              {g.min} – {g.max}
            </span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

function Kpis({ d }: { d: ResultsResponse }) {
  const s = d.summary;
  const up = (s.change ?? 0) >= 0;
  return (
    <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
      <div className="relative overflow-hidden rounded-[24px] bg-navy p-5 text-white sm:p-6">
        <div aria-hidden className="absolute -right-6 -bottom-6 size-24 rounded-full bg-sand/10" />
        <div className="text-sm text-white/70">Overall average</div>
        <div className="mt-3 font-display text-[40px] font-bold leading-none tracking-[-0.04em] sm:text-[48px]">
          <CountUp value={s.average} decimals={1} />
          <span className="text-xl">%</span>
        </div>
        {s.change !== null && (
          <div className={cn("mt-3 flex items-center gap-1 text-xs font-semibold", up ? "text-sand" : "text-[#ffb3bb]")}>
            {up ? <TrendingUp className="size-3.5" /> : <TrendingDown className="size-3.5" />}
            {Math.abs(s.change)} {up ? "up" : "down"} from last term
          </div>
        )}
      </div>
      <Kpi label="Class position">
        <CountUp value={s.position} />
        <span className="text-xl">{ordinalSuffix(s.position)}</span>
        <Sub>out of {s.classSize} students</Sub>
      </Kpi>
      <Kpi label="Best subject">
        <span className="text-clay">
          <CountUp value={s.bestSubject.total} />
        </span>
        <Sub>{s.bestSubject.name}</Sub>
      </Kpi>
      <Kpi label="Attendance">
        {s.attendance !== null ? (
          <>
            <CountUp value={s.attendance} />
            <span className="text-xl">%</span>
            <Sub>
              {s.daysPresent} of {s.schoolDays} school days
            </Sub>
          </>
        ) : (
          "—"
        )}
      </Kpi>
    </div>
  );
}

function Kpi({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-[24px] border border-line bg-white p-5 sm:p-6">
      <div className="text-sm text-muted-ink">{label}</div>
      <div className="mt-3 font-display text-[40px] font-bold leading-none tracking-[-0.04em] sm:text-[48px]">{children}</div>
    </div>
  );
}
const Sub = ({ children }: { children: React.ReactNode }) => (
  <div className="mt-3 font-sans text-xs font-normal tracking-normal text-subtle">{children}</div>
);

function ResultsTable({ d }: { d: ResultsResponse }) {
  const best = d.summary.bestSubject.name;
  const failed = d.results.filter((r) => r.total < 50).length;
  return (
    <div className="mt-4 overflow-hidden rounded-[28px] border border-line bg-white p-2 sm:p-3">
      {/* desktop table */}
      <div className="hidden md:block">
        <div className="grid grid-cols-[1.6fr_0.6fr_0.7fr_1.7fr_0.6fr_0.7fr_1fr] items-center gap-3 rounded-2xl bg-[#eef2f9] px-5 py-3.5 text-[11px] font-bold tracking-[0.1em] text-subtle uppercase">
          <span>Subject</span>
          <span>CA /30</span>
          <span>Exam /70</span>
          <span>Total /100</span>
          <span>Grade</span>
          <span>Class avg</span>
          <span>Remark</span>
        </div>
        {d.results.map((r, i) => (
          <motion.div
            key={r.subject}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 + i * 0.04, ease: EASE }}
            className={cn(
              "grid grid-cols-[1.6fr_0.6fr_0.7fr_1.7fr_0.6fr_0.7fr_1fr] items-center gap-3 border-b border-line px-5 py-4 text-[15px] last:border-0",
              r.subject === best && "rounded-xl bg-[#fdeef0]",
            )}
          >
            <span className="font-semibold">{r.subject}</span>
            <span className="text-ink-soft tabular-nums">{r.ca}</span>
            <span className="text-ink-soft tabular-nums">{r.exam}</span>
            <span className="flex items-center gap-3">
              <span className={cn("w-8 font-display text-lg font-bold tabular-nums", r.subject === best && "text-clay")}>{r.total}</span>
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#e2e8f3]">
                <motion.span
                  className={cn("block h-full rounded-full", barTone(r.total, r.subject === best))}
                  initial={{ width: 0 }}
                  animate={{ width: `${r.total}%` }}
                  transition={{ duration: 1.1, delay: 0.3 + i * 0.05, ease: EASE }}
                />
              </span>
            </span>
            <GradeChip grade={r.grade} />
            <span className="text-subtle tabular-nums">{r.classAverage}</span>
            <span className="text-ink-soft">{r.remark}</span>
          </motion.div>
        ))}
      </div>

      {/* mobile cards */}
      <div className="divide-y divide-line md:hidden">
        {d.results.map((r, i) => (
          <motion.div
            key={r.subject}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.03 }}
            className={cn("px-3 py-4", r.subject === best && "rounded-xl bg-[#fdeef0]")}
          >
            <div className="flex items-center justify-between gap-3">
              <span className="font-semibold">{r.subject}</span>
              <span className="flex items-center gap-2">
                <span className={cn("font-display text-xl font-bold", r.subject === best && "text-clay")}>{r.total}</span>
                <GradeChip grade={r.grade} />
              </span>
            </div>
            <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-[#e2e8f3]">
              <motion.span
                className={cn("block h-full rounded-full", barTone(r.total, r.subject === best))}
                initial={{ width: 0 }}
                animate={{ width: `${r.total}%` }}
                transition={{ duration: 1, delay: 0.2 + i * 0.04, ease: EASE }}
              />
            </div>
            <div className="mt-2 flex justify-between text-xs text-subtle">
              <span>
                CA {r.ca}/30 · Exam {r.exam}/70
              </span>
              <span>
                Class avg {r.classAverage} · {r.remark}
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="mt-2 flex flex-col gap-2 rounded-2xl bg-sand-wash px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <span className="flex items-center gap-2 font-bold">
          {failed > 0 && <AlertTriangle className="size-4 text-clay" />}
          {d.summary.subjects} subjects · {failed === 0 ? "all passed" : `${failed} below 50`}
        </span>
        <span className="flex items-center gap-4 text-sm">
          <span>
            Total <b className="ml-1 font-display text-lg">{d.summary.totalMarks} / {d.summary.maxMarks}</b>
          </span>
          <span className="h-5 w-px bg-navy/20" />
          <span>
            Average <b className="ml-1 font-display text-lg">{d.summary.average}%</b>
          </span>
        </span>
      </div>
    </div>
  );
}

function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="mx-auto max-w-xl rounded-[28px] border border-line bg-white p-10 text-center">
      <div className="font-display text-2xl font-bold">{title}</div>
      <p className="mt-3 text-muted-ink">{body}</p>
      <Button asChild variant="outline" className="mt-6">
        <Link href="/contact?topic=Results%20portal">Contact the school</Link>
      </Button>
    </div>
  );
}
