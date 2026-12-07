"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Eye, Search, TrendingDown, TrendingUp } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as React from "react";
import { toast } from "sonner";
import { CountUp, EASE } from "@/components/motion";
import { NotificationBell, initials } from "@/components/portal/user-menu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useStaffUser } from "./staff-user";

type OverviewData = {
  term: { id: string; label: string; year: number; number: number };
  terms: { id: string; label: string; publishedAt: string | null }[];
  markSheets: { submitted: number; expected: number; outstandingTeachers: number };
  kpis: {
    schoolAverage: number;
    schoolAverageChange: number | null;
    enrolled: number;
    newThisYear: number;
    passingAll: number;
    passingAllChange: number | null;
    attendance: number;
    attendanceChange: number | null;
    previousTermLabel: string | null;
  };
  byForm: { form: number; label: string; students: number; average: number; passRate: number; attendance: number }[];
  topStudents: { id: string; name: string; detail: string; average: number }[];
  subjectAverages: { name: string; average: number }[];
  needsAttention: { count: number; students: { id: string; name: string; initials: string; detail: string; average: number; reason: string }[] };
};

type StudentsData = {
  total: number;
  formTotal: number;
  page: number;
  pages: number;
  students: {
    id: string;
    name: string;
    admissionNo: string;
    className: string;
    average: number | null;
    position: string | null;
    positionOf: number | null;
    attendance: number | null;
    change: number | null;
    status: "Top performer" | "Needs support" | "On track" | null;
  }[];
};

const readOnly = (what: string) => toast(`${what} is read-only in this demo`, { description: "This is a demo. Editing tools are coming soon." });

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export function Overview() {
  const user = useStaffUser();
  const [termId, setTermId] = React.useState<string>();
  const q = useQuery({
    queryKey: ["staff-overview", termId ?? "latest"],
    queryFn: () => api<OverviewData>(`/staff/overview${termId ? `?termId=${termId}` : ""}`),
    placeholderData: keepPreviousData,
  });
  const [search, setSearch] = React.useState("");
  const tableRef = React.useRef<HTMLDivElement>(null);

  const surname = user.fullName.split(" ").at(-1);
  const honorific = user.fullName.match(/^(Mrs?\.|Ms\.|Dr\.)/)?.[0];

  return (
    <div>
      <div className="flex items-center gap-3">
        <form
          className="relative max-w-[420px] flex-1"
          onSubmit={(e) => {
            e.preventDefault();
            tableRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
          }}
        >
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-subtle" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search students, classes or admission numbers"
            className="h-12 rounded-full border-line bg-white pl-11"
          />
        </form>
        <div className="ml-auto hidden items-center gap-3 sm:flex">
          <span className="text-sm text-muted-ink">{new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span>
          <NotificationBell className="hidden lg:grid" />
        </div>
      </div>

      <div className="mt-7 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-[15px] text-muted-ink">
            {greeting()}, {honorific ? `${honorific} ${surname}` : user.fullName.split(" ")[0]}
          </div>
          <h1 className="mt-1 font-display text-[40px] font-bold leading-none tracking-[-0.045em] sm:text-[52px]">
            School <span className="accent-serif text-clay">overview</span>
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {q.data && (
            <Select value={q.data.term.id} onValueChange={setTermId}>
              <SelectTrigger className="h-11" aria-label="Term">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {q.data.terms.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <Button variant="outline" className="h-11" onClick={() => readOnly("Export to Excel")}>
            Export to Excel
          </Button>
          <Button className="h-11" onClick={() => readOnly("Publishing results")}>
            Publish results
          </Button>
        </div>
      </div>

      {!q.data ? (
        <OverviewSkeleton />
      ) : (
        <motion.div key={q.data.term.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
          <MarkSheets d={q.data} />
          <Kpis d={q.data} />
          <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            <FormChart d={q.data} />
            <TopStudents d={q.data} />
          </div>
          <div className="mt-4 grid gap-4 xl:grid-cols-2">
            <SubjectAverages d={q.data} />
            <NeedsAttention d={q.data} />
          </div>
          <div ref={tableRef} className="scroll-mt-24">
            <StudentsTable termId={q.data.term.id} search={search} />
          </div>
        </motion.div>
      )}
    </div>
  );
}

function OverviewSkeleton() {
  return (
    <div className="mt-6 space-y-4">
      <Skeleton className="h-20 rounded-[24px]" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-[124px] rounded-[24px]" />
        ))}
      </div>
      <Skeleton className="h-[380px] rounded-[28px]" />
    </div>
  );
}

const card = "rounded-[28px] border border-line bg-white";

function MarkSheets({ d }: { d: OverviewData }) {
  const pct = Math.round((d.markSheets.submitted / d.markSheets.expected) * 100);
  const [v, setV] = React.useState(0);
  React.useEffect(() => {
    const t = setTimeout(() => setV(pct), 150);
    return () => clearTimeout(t);
  }, [pct]);
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-6 flex flex-col gap-4 rounded-[24px] bg-sand-wash px-5 py-4 sm:px-6 md:flex-row md:items-center md:gap-8"
    >
      <div className="md:w-[260px]">
        <div className="font-bold">Term {d.term.number} mark sheets</div>
        <div className="text-sm text-muted-ink">
          {d.markSheets.submitted} of {d.markSheets.expected} in. {d.markSheets.expected - d.markSheets.submitted} still to come from {d.markSheets.outstandingTeachers} teachers.
        </div>
      </div>
      <div className="flex flex-1 items-center gap-4">
        <Progress value={v} className="h-2.5 bg-white" />
        <span className="font-display text-2xl font-bold">{pct}%</span>
      </div>
      <Button variant="outline" className="h-10 border-navy bg-transparent" onClick={() => readOnly("Sending reminders")}>
        Send reminder
      </Button>
    </motion.div>
  );
}

function Delta({ v, suffix = "", label, invert, dark }: { v: number | null; suffix?: string; label: string; invert?: boolean; dark?: boolean }) {
  if (v === null) return null;
  const good = invert ? v <= 0 : v >= 0;
  return (
    <div className={cn("mt-2 flex items-center gap-1 text-xs font-semibold", dark ? "text-sand" : good ? "text-mint-ink" : "text-clay")}>
      {v >= 0 ? <TrendingUp className="size-3.5" /> : <TrendingDown className="size-3.5" />}
      {Math.abs(v)}
      {suffix} {label}
    </div>
  );
}

function Kpis({ d }: { d: OverviewData }) {
  const k = d.kpis;
  const prev = k.previousTermLabel ? `from ${k.previousTermLabel}` : "";
  const items = [
    { label: "School average", node: <CountUp value={k.schoolAverage} decimals={1} />, unit: "%", delta: <Delta dark v={k.schoolAverageChange} label={prev} />, dark: true },
    { label: "Students enrolled", node: <CountUp value={k.enrolled} />, delta: <div className="mt-2 text-xs font-semibold text-mint-ink">↑ {k.newThisYear} joined this year</div> },
    { label: "Passing every subject", node: <CountUp value={k.passingAll} />, unit: "%", delta: <Delta v={k.passingAllChange} suffix=" points" label={prev} /> },
    { label: "Attendance this term", node: <CountUp value={k.attendance} decimals={1} />, unit: "%", delta: <Delta v={k.attendanceChange} label={prev} /> },
  ];
  return (
    <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map((it, i) => (
        <motion.div
          key={it.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 * i, ease: EASE, duration: 0.6 }}
          whileHover={{ y: -4 }}
          className={cn("rounded-[24px] p-5 sm:p-6", it.dark ? "bg-navy text-white" : "border border-line bg-white")}
        >
          <div className={cn("text-sm", it.dark ? "text-white/70" : "text-muted-ink")}>{it.label}</div>
          <div className="mt-3 font-display text-[36px] font-bold leading-none tracking-[-0.04em] sm:text-[44px]">
            {it.node}
            {it.unit && <span className="text-xl">{it.unit}</span>}
          </div>
          {it.delta}
        </motion.div>
      ))}
    </div>
  );
}

function FormChart({ d }: { d: OverviewData }) {
  const [metric, setMetric] = React.useState<"average" | "passRate" | "attendance">("average");
  const vals = d.byForm.map((f) => f[metric]);
  const max = Math.max(...vals);
  const lo = Math.max(0, Math.floor((Math.min(...vals) - 15) / 10) * 10);
  const hi = Math.min(100, Math.ceil((max + 5) / 10) * 10);
  const ticks = Array.from({ length: (hi - lo) / 10 + 1 }, (_, i) => hi - i * 10);
  const leader = d.byForm.find((f) => f[metric] === max)!;
  const title = { average: "leads the school", passRate: "has the best pass rate", attendance: "has the best attendance" }[metric];

  return (
    <div className={cn(card, "p-5 sm:p-7")}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="text-[11px] font-bold tracking-[0.14em] text-clay uppercase">
            {metric === "average" ? "Average" : metric === "passRate" ? "Pass rate" : "Attendance"} by form
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={metric}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="mt-1.5 font-display text-2xl font-bold tracking-tight"
            >
              {leader.form >= 5 ? (leader.form === 5 ? "Lower Sixth" : "Upper Sixth") : leader.label} {title}
            </motion.div>
          </AnimatePresence>
        </div>
        <Tabs value={metric} onValueChange={(v) => setMetric(v as typeof metric)}>
          <TabsList>
            <TabsTrigger value="average">Average</TabsTrigger>
            <TabsTrigger value="passRate">Pass rate</TabsTrigger>
            <TabsTrigger value="attendance">Attendance</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="relative mt-6 h-[260px] pl-8">
        {ticks.map((t) => (
          <div key={t} className="absolute right-0 left-8 flex items-center" style={{ bottom: `${((t - lo) / (hi - lo)) * 100}%` }}>
            <span className="absolute -left-8 w-6 -translate-y-px text-right text-[11px] text-subtle">{t}</span>
            <span className="h-px w-full bg-line" />
          </div>
        ))}
        <div className="absolute inset-0 left-10 flex items-end justify-around gap-2 sm:gap-4">
          {d.byForm.map((f, i) => {
            const v = f[metric];
            const top = v === max;
            return (
              <div key={f.form} className="group flex h-full w-full max-w-[76px] flex-col items-center justify-end">
                <motion.span
                  key={`${metric}-l`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + i * 0.06 }}
                  className="mb-1.5 font-display text-sm font-bold sm:text-lg"
                >
                  {v}
                </motion.span>
                <motion.div
                  className={cn("w-full rounded-t-[10px] transition-colors sm:rounded-t-[14px]", top ? "bg-sand" : "bg-navy group-hover:bg-navy-line")}
                  initial={{ height: 0 }}
                  animate={{ height: `${((v - lo) / (hi - lo)) * 100}%` }}
                  transition={{ duration: 0.9, delay: i * 0.06, ease: EASE }}
                />
              </div>
            );
          })}
        </div>
      </div>
      <div className="mt-3 flex justify-around gap-2 pl-10 sm:gap-4">
        {d.byForm.map((f) => (
          <div key={f.form} className="w-full max-w-[76px] text-center">
            <div className="text-xs font-bold sm:text-sm">{f.label}</div>
            <div className="hidden text-[11px] text-subtle sm:block">{f.students} students</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function TopStudents({ d }: { d: OverviewData }) {
  return (
    <div className={cn(card, "p-5 sm:p-7")}>
      <div className="flex items-center justify-between">
        <div className="text-[11px] font-bold tracking-[0.14em] text-clay uppercase">Top students this term</div>
        <button type="button" onClick={() => readOnly("Full rankings")} className="text-sm font-semibold hover:text-clay">
          See all
        </button>
      </div>
      <ol className="mt-4 divide-y divide-line">
        {d.topStudents.map((s, i) => (
          <motion.li
            key={s.id}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 + i * 0.07 }}
            className="flex items-center gap-3 py-3.5"
          >
            <span className={cn("grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold", i === 0 ? "bg-sand text-white" : "bg-[#eaeff8]")}>{i + 1}</span>
            <div className="min-w-0 flex-1">
              <div className="truncate font-bold">{s.name}</div>
              <div className="text-xs text-subtle">{s.detail}</div>
            </div>
            <span className="font-display text-xl font-bold">{s.average}%</span>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}

function SubjectAverages({ d }: { d: OverviewData }) {
  const lowest = Math.min(...d.subjectAverages.map((s) => s.average));
  return (
    <div className={cn(card, "p-5 sm:p-7")}>
      <div className="flex items-center justify-between">
        <div className="text-[11px] font-bold tracking-[0.14em] text-clay uppercase">Subject averages · O Level</div>
        <span className="text-xs text-subtle">Forms 1 – 4</span>
      </div>
      <div className="mt-5 space-y-3.5">
        {d.subjectAverages.map((s, i) => (
          <div key={s.name} className="grid grid-cols-[130px_1fr_44px] items-center gap-3 text-sm sm:grid-cols-[160px_1fr_48px]">
            <span className="truncate font-medium">{s.name}</span>
            <span className="h-2 overflow-hidden rounded-full bg-[#e2e8f3]">
              <motion.span
                className={cn("block h-full rounded-full", s.average === lowest ? "bg-clay" : "bg-navy")}
                initial={{ width: 0 }}
                animate={{ width: `${s.average}%` }}
                transition={{ duration: 1, delay: 0.1 + i * 0.06, ease: EASE }}
              />
            </span>
            <span className="text-right font-display font-bold">{s.average}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function NeedsAttention({ d }: { d: OverviewData }) {
  return (
    <div className={cn(card, "p-5 sm:p-7")}>
      <div className="flex items-center justify-between">
        <div className="text-[11px] font-bold tracking-[0.14em] text-clay uppercase">Needs attention</div>
        <Badge variant="clay">{d.needsAttention.count} students</Badge>
      </div>
      <ul className="mt-3 divide-y divide-line">
        {d.needsAttention.students.map((s, i) => (
          <motion.li
            key={s.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.07 }}
            className="flex items-center gap-3 py-3.5"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#eaeff8] text-xs font-bold">{s.initials}</span>
            <div className="min-w-0 flex-1">
              <div className="truncate">
                <span className="font-bold">{s.name}</span> <span className="text-xs text-subtle">· {s.detail}</span>
              </div>
              <div className="text-xs font-medium text-clay">{s.reason}</div>
            </div>
            <span className="font-display text-xl font-bold">{s.average}%</span>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

const FORMS = [
  { v: "all", l: "All forms" },
  { v: "1", l: "Form 1" },
  { v: "2", l: "Form 2" },
  { v: "3", l: "Form 3" },
  { v: "4", l: "Form 4" },
  { v: "sixth", l: "Sixth Form" },
];

function useDebounced<T>(v: T, ms = 300) {
  const [d, setD] = React.useState(v);
  React.useEffect(() => {
    const t = setTimeout(() => setD(v), ms);
    return () => clearTimeout(t);
  }, [v, ms]);
  return d;
}

export function StudentsTable({ termId, search, defaultForm = "3", title = "All students" }: { termId: string; search: string; defaultForm?: string; title?: string }) {
  const router = useRouter();
  const [form, setForm] = React.useState(defaultForm);
  const q = useDebounced(search.trim());
  // Page resets to 1 whenever the filter changes, without an extra effect/render.
  const filterKey = `${form}|${q}`;
  const [paging, setPaging] = React.useState({ key: filterKey, page: 1 });
  const page = paging.key === filterKey ? paging.page : 1;
  const setPage = (next: number | ((p: number) => number)) =>
    setPaging({ key: filterKey, page: typeof next === "function" ? next(page) : next });

  const res = useQuery({
    queryKey: ["staff-students", termId, form, page, q],
    queryFn: () => api<StudentsData>(`/staff/students?termId=${termId}&form=${form}&page=${page}${q ? `&q=${encodeURIComponent(q)}` : ""}`),
    placeholderData: keepPreviousData,
  });
  const data = res.data;
  const label = FORMS.find((f) => f.v === form)!.l;

  return (
    <div className={cn(card, "mt-4 p-3 sm:p-5")}>
      <div className="flex flex-col gap-3 px-2 pt-2 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-baseline gap-x-3">
          <h2 className="font-display text-2xl font-bold tracking-tight sm:text-[28px]">{title}</h2>
          {data && (
            <span className="text-sm text-muted-ink">
              Showing {data.students.length} of {data.total}
              {q ? ` matching “${q}”` : ""} in {label}
            </span>
          )}
        </div>
        <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
          {FORMS.map((f) => (
            <button
              key={f.v}
              type="button"
              onClick={() => setForm(f.v)}
              className={cn(
                "relative shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition",
                form === f.v ? "border-navy text-white" : "border-line-strong bg-white hover:border-navy/40",
              )}
            >
              {form === f.v && <motion.span layoutId="form-chip" className="absolute inset-0 rounded-full bg-navy" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
              <span className="relative">{f.l}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[860px] text-sm">
          <thead>
            <tr className="bg-[#eef2f9] text-left text-[11px] font-bold tracking-[0.1em] text-subtle uppercase">
              {["Student ↑", "Admission no.", "Class", "Average", "Form position", "Attendance", "vs last term", "Status", ""].map((h, i) => (
                <th key={h || i} className={cn("px-4 py-3", i === 0 && "rounded-l-2xl", i === 8 && "rounded-r-2xl")}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className={cn("transition-opacity", res.isFetching && "opacity-60")}>
            {!data
              ? Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={9} className="px-4 py-3">
                      <Skeleton className="h-8" />
                    </td>
                  </tr>
                ))
              : data.students.map((s, i) => (
                  <motion.tr
                    key={s.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.03 }}
                    className="cursor-pointer border-b border-line transition-colors last:border-0 hover:bg-cream/70"
                    onClick={() => router.push(`/staff/students/${s.id}`)}
                  >
                    <td className="px-4 py-3.5">
                      <span className="flex items-center gap-3">
                        <span className="grid size-9 place-items-center rounded-full bg-sand-soft text-[11px] font-bold">{initials(s.name)}</span>
                        <span className="font-bold whitespace-nowrap">{s.name}</span>
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-muted-ink">{s.admissionNo}</td>
                    <td className="px-4 py-3.5">{s.className}</td>
                    <td className="px-4 py-3.5 font-display text-base font-bold">{s.average !== null ? `${s.average}%` : "—"}</td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      {s.position ?? "—"} <span className="text-subtle">/ {s.positionOf}</span>
                    </td>
                    <td className="px-4 py-3.5">{s.attendance !== null ? `${s.attendance}%` : "—"}</td>
                    <td className={cn("px-4 py-3.5 font-semibold whitespace-nowrap", (s.change ?? 0) >= 0 ? "text-mint-ink" : "text-clay")}>
                      {s.change === null ? "—" : `${s.change >= 0 ? "▲" : "▼"} ${Math.abs(s.change)}`}
                    </td>
                    <td className="px-4 py-3.5">
                      {s.status && (
                        <Badge variant={s.status === "Top performer" ? "default" : s.status === "Needs support" ? "clay" : "mint"}>{s.status}</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <Link
                        href={`/staff/students/${s.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="grid size-8 place-items-center rounded-full text-subtle transition hover:bg-sand-soft hover:text-navy"
                        aria-label={`Open ${s.name}`}
                      >
                        <Eye className="size-4" />
                      </Link>
                    </td>
                  </motion.tr>
                ))}
            {data && data.students.length === 0 && (
              <tr>
                <td colSpan={9} className="px-4 py-12 text-center text-muted-ink">
                  No students match that search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {data && data.pages > 1 && (
        <div className="mt-3 flex items-center justify-between px-2 pb-1">
          <span className="text-sm text-muted-ink">
            Page {data.page} of {data.pages}
          </span>
          <div className="flex items-center gap-1.5">
            <Button variant="outline" size="icon" className="size-10" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} aria-label="Previous page">
              <ChevronLeft />
            </Button>
            {pageWindow(data.page, data.pages).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPage(p)}
                className={cn("hidden size-10 rounded-full text-sm font-semibold transition sm:block", p === data.page ? "bg-navy text-white" : "hover:bg-sand-soft")}
              >
                {p}
              </button>
            ))}
            <Button variant="outline" size="icon" className="size-10" disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)} aria-label="Next page">
              <ChevronRight />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function pageWindow(page: number, pages: number) {
  const start = Math.max(1, Math.min(page - 1, pages - 2));
  return Array.from({ length: Math.min(3, pages) }, (_, i) => start + i);
}
