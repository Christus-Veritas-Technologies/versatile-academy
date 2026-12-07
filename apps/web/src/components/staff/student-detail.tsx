"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { ArrowLeft, Loader2, Mail, Phone, Save, UserRound } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { EASE } from "@/components/motion";
import { DownloadReportButton } from "@/components/pdf/download-report-button";
import { GradeChip, barTone } from "@/components/portal/grade-chip";
import { initials } from "@/components/portal/user-menu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { ordinalSuffix, type ResultsResponse } from "@/lib/portal-types";
import { applyFieldErrors, useClasses } from "@/lib/staff-api";
import { cn } from "@/lib/utils";

type Detail = {
  student: { id: string; firstName: string; lastName: string; name: string; admissionNo: string; form: number; formLabel: string; className: string; classTeacher: string; enrolledYear: number; hasPortalAccount: boolean };
  guardians: { id: string; fullName: string; email: string | null; phone: string | null }[];
  history: { termId: string; label: string; average: number; classAverage: number; position: number; classSize: number; attendance: number | null; subjects: number }[];
};

const name = (l: string) => z.string().trim().min(2, `Enter the ${l}`).max(40).regex(/^[\p{L}][\p{L}' -]*$/u, "Use letters only");
const schema = z.object({ firstName: name("first name"), lastName: name("last name"), className: z.string().min(1), classTeacher: z.string().trim().min(3, "Enter the class teacher").max(60) });
type Values = z.infer<typeof schema>;

export function StudentDetail({ id }: { id: string }) {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["staff-student", id], queryFn: () => api<Detail>(`/staff/students/${id}`) });
  const [termId, setTermId] = React.useState<string>();
  const activeTerm = termId ?? q.data?.history.at(-1)?.termId;
  const results = useQuery({
    queryKey: ["results", id, activeTerm],
    queryFn: () => api<ResultsResponse>(`/portal/results?studentId=${id}&termId=${activeTerm}`),
    enabled: !!activeTerm,
    placeholderData: (p) => p,
  });

  if (q.isError) return <p className="text-clay">{(q.error as Error).message}</p>;
  if (!q.data) return <Skeleton className="h-[640px] rounded-[28px]" />;
  const { student, guardians, history } = q.data;
  const maxAvg = 100;

  return (
    <div>
      <Button asChild variant="ghost" className="-ml-3 mb-3">
        <Link href="/staff/students">
          <ArrowLeft /> All students
        </Link>
      </Button>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ease: EASE, duration: 0.6 }}
        className="relative overflow-hidden rounded-[28px] bg-navy p-6 text-white sm:p-8"
      >
        <div aria-hidden className="absolute -top-20 -right-16 size-72 rounded-full bg-sand/20 blur-3xl" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-5">
            <span className="grid size-20 shrink-0 place-items-center rounded-full border-4 border-sand bg-navy-soft font-display text-2xl font-bold">{initials(student.name)}</span>
            <div>
              <div className="font-mono text-sm text-white/70">{student.admissionNo}</div>
              <h1 className="font-display text-[34px] font-bold leading-none tracking-[-0.04em] sm:text-[44px]">{student.name}</h1>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge variant="sandStrong">{student.formLabel}</Badge>
                <Badge className="bg-white/10">Class {student.className}</Badge>
                <Badge className="bg-white/10">Since {student.enrolledYear}</Badge>
                <Badge className={student.hasPortalAccount ? "bg-mint text-mint-ink" : "bg-white/10"}>{student.hasPortalAccount ? "Has portal login" : "No portal login yet"}</Badge>
              </div>
            </div>
          </div>
          {activeTerm && <DownloadReportButton studentId={student.id} termId={activeTerm} variant="sand" />}
        </div>
      </motion.div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          {/* History */}
          <div className="rounded-[28px] border border-line bg-white p-5 sm:p-7">
            <div className="text-[11px] font-bold tracking-[0.14em] text-clay uppercase">Term by term</div>
            {history.length === 0 ? (
              <p className="mt-4 text-muted-ink">No published results yet. Enter marks under Results and they&apos;ll appear here.</p>
            ) : (
              <div className="mt-5 grid grid-cols-3 gap-3">
                {history.map((h) => {
                  const active = h.termId === activeTerm;
                  return (
                    <button
                      key={h.termId}
                      type="button"
                      onClick={() => setTermId(h.termId)}
                      className={cn("rounded-[20px] border p-4 text-left transition", active ? "border-navy bg-navy text-white" : "border-line hover:border-navy/40")}
                    >
                      <div className={cn("text-xs font-semibold", active ? "text-white/70" : "text-subtle")}>{h.label}</div>
                      <div className="mt-2 font-display text-3xl font-bold tracking-tight">
                        {h.average}
                        <span className="text-base">%</span>
                      </div>
                      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#e2e8f3]/40">
                        <motion.div className={cn("h-full rounded-full", active ? "bg-sand" : "bg-navy")} initial={{ width: 0 }} animate={{ width: `${(h.average / maxAvg) * 100}%` }} transition={{ duration: 0.9, ease: EASE }} />
                      </div>
                      <div className={cn("mt-2 text-xs", active ? "text-white/80" : "text-muted-ink")}>
                        {h.position}
                        {ordinalSuffix(h.position)} of {h.classSize} · class avg {h.classAverage}
                        {h.attendance !== null ? ` · ${h.attendance}% present` : ""}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Results for the selected term */}
          <div className="rounded-[28px] border border-line bg-white p-3 sm:p-4">
            <div className="flex items-center justify-between px-3 pt-2 pb-3">
              <div className="font-display text-xl font-bold">{results.data?.term.label ?? "Results"}</div>
              {results.data && (
                <span className="text-sm text-muted-ink">
                  Average <b className="font-display text-navy">{results.data.summary.average}%</b>
                </span>
              )}
            </div>
            {!results.data ? (
              <Skeleton className="h-64" />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-sm">
                  <thead>
                    <tr className="bg-[#eef2f9] text-left text-[11px] font-bold tracking-[0.1em] text-subtle uppercase">
                      <th className="rounded-l-2xl px-4 py-3">Subject</th>
                      <th className="px-3 py-3">CA</th>
                      <th className="px-3 py-3">Exam</th>
                      <th className="px-3 py-3">Total</th>
                      <th className="px-3 py-3">Grade</th>
                      <th className="rounded-r-2xl px-3 py-3">Class avg</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.data.results.map((r) => (
                      <tr key={r.subject} className="border-b border-line last:border-0">
                        <td className="px-4 py-3 font-semibold">{r.subject}</td>
                        <td className="px-3 py-3 text-muted-ink">{r.ca}</td>
                        <td className="px-3 py-3 text-muted-ink">{r.exam}</td>
                        <td className="px-3 py-3">
                          <span className="flex items-center gap-2">
                            <b className="w-7 font-display">{r.total}</b>
                            <span className="h-1.5 w-20 overflow-hidden rounded-full bg-[#e2e8f3]">
                              <span className={cn("block h-full rounded-full", barTone(r.total, false))} style={{ width: `${r.total}%` }} />
                            </span>
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          <GradeChip grade={r.grade} />
                        </td>
                        <td className="px-3 py-3 text-subtle">{r.classAverage}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <EditStudent detail={q.data} onSaved={() => qc.invalidateQueries({ queryKey: ["staff-student", id] })} />
          <div className="rounded-[28px] border border-line bg-white p-5 sm:p-7">
            <div className="text-[11px] font-bold tracking-[0.14em] text-clay uppercase">Parents & guardians</div>
            {guardians.length === 0 ? (
              <p className="mt-3 text-sm text-muted-ink">
                No parent has linked this student yet. Parents can do it from their portal profile using <b>{student.admissionNo}</b> and the surname <b>{student.lastName}</b>.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {guardians.map((g) => (
                  <li key={g.id} className="flex items-start gap-3 rounded-2xl bg-cream p-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-sand-soft text-navy">
                      <UserRound className="size-4" />
                    </span>
                    <div className="min-w-0 text-sm">
                      <div className="font-bold">{g.fullName}</div>
                      {g.email && (
                        <a href={`mailto:${g.email}`} className="flex items-center gap-1.5 truncate text-muted-ink hover:text-clay">
                          <Mail className="size-3.5" /> {g.email}
                        </a>
                      )}
                      {g.phone && (
                        <a href={`tel:${g.phone}`} className="flex items-center gap-1.5 text-muted-ink hover:text-clay">
                          <Phone className="size-3.5" /> {g.phone}
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function EditStudent({ detail, onSaved }: { detail: Detail; onSaved: () => void }) {
  const classes = useClasses();
  const qc = useQueryClient();
  const st = detail.student;
  // Memoised so the form only resets when the saved record actually changes, not on every render.
  const values = React.useMemo(
    () => ({ firstName: st.firstName, lastName: st.lastName, className: st.className, classTeacher: st.classTeacher }),
    [st.firstName, st.lastName, st.className, st.classTeacher],
  );
  // keepDirtyValues: a refetch after saving must not wipe what someone is typing.
  const form = useForm<Values>({ resolver: zodResolver(schema), values, resetOptions: { keepDirtyValues: true }, mode: "onTouched" });
  const save = useMutation({
    mutationFn: (v: Values) => api<{ message: string }>(`/staff/students/${st.id}`, { method: "PATCH", json: v }),
    onSuccess: (r, saved) => {
      // The saved values become the new baseline straight away, before the refetch lands.
      form.reset(saved, { keepValues: false });
      toast.success("Saved", { description: r.message });
      qc.invalidateQueries({ queryKey: ["staff-students"] });
      qc.invalidateQueries({ queryKey: ["staff-classes"] });
      onSaved();
    },
    onError: (e) => {
      applyFieldErrors(e, form.setError as never);
      toast.error("Couldn't save", { description: (e as Error).message });
    },
  });
  return (
    <div className="rounded-[28px] border border-line bg-white p-5 sm:p-7">
      <div className="text-[11px] font-bold tracking-[0.14em] text-clay uppercase">Student details</div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit((v) => save.mutate(v))} noValidate className="mt-4 grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="firstName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>First name</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="lastName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Last name</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <FormField
            control={form.control}
            name="className"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Class</FormLabel>
                <Select
                  value={field.value}
                  onValueChange={(v) => {
                    field.onChange(v);
                    const t = classes.data?.classes.find((c) => c.className === v)?.classTeacher;
                    if (t) form.setValue("classTeacher", t, { shouldDirty: true });
                  }}
                >
                  <FormControl>
                    <SelectTrigger className="h-[52px] w-full rounded-[14px] bg-[#f8fafd] px-4 text-[15px] font-normal">
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent className="max-h-72">
                    {classes.data?.classes.map((c) => (
                      <SelectItem key={c.className} value={c.className}>
                        {c.className} · {c.formLabel}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="classTeacher"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Class teacher</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" disabled={save.isPending || !form.formState.isDirty}>
            {save.isPending ? <Loader2 className="animate-spin" /> : <Save />}
            {save.isPending ? "Saving…" : "Save changes"}
          </Button>
        </form>
      </Form>
    </div>
  );
}
