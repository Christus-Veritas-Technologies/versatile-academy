"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, Loader2, RotateCcw, Save } from "lucide-react";
import * as React from "react";
import { toast } from "sonner";
import { EASE } from "@/components/motion";
import { GradeChip } from "@/components/portal/grade-chip";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { useClasses } from "@/lib/staff-api";
import { cn } from "@/lib/utils";
import { StaffPageHeader } from "./page-header";

type Row = { studentId: string; name: string; admissionNo: string; ca: number | null; exam: number | null; remark: string; total: number | null; grade: string | null };
type MarksResponse = { subjects: { id: string; name: string; level: string }[]; subject: { id: string; name: string } | null; rows: Row[] };
type Draft = { ca: string; exam: string; remark: string };

const gradeOf = (t: number) => (t >= 75 ? "A" : t >= 65 ? "B" : t >= 50 ? "C" : t >= 40 ? "D" : t >= 30 ? "E" : "U");

function cellError(v: string, max: number) {
  if (v.trim() === "") return "Required";
  if (!/^\d+$/.test(v.trim())) return "Whole number";
  if (Number(v) > max) return `Max ${max}`;
  return null;
}

export function MarkEntry() {
  const qc = useQueryClient();
  const classes = useClasses();
  const [termId, setTermId] = React.useState<string>();
  const [className, setClassName] = React.useState("3B");
  const [subjectId, setSubjectId] = React.useState<string>();
  const term = termId ?? classes.data?.terms[0]?.id;

  const marks = useQuery({
    queryKey: ["staff-marks", term, className, subjectId ?? "first"],
    queryFn: () => api<MarksResponse>(`/staff/marks?termId=${term}&className=${className}${subjectId ? `&subjectId=${subjectId}` : ""}`),
    enabled: !!term,
  });
  const [drafts, setDrafts] = React.useState<Record<string, Draft>>({});
  const key = `${term}|${className}|${marks.data?.subject?.id}`;
  const [loadedKey, setLoadedKey] = React.useState("");
  if (marks.data && loadedKey !== key) {
    // Reset the editable copy whenever a different sheet loads.
    setLoadedKey(key);
    setDrafts(Object.fromEntries(marks.data.rows.map((r) => [r.studentId, { ca: r.ca?.toString() ?? "", exam: r.exam?.toString() ?? "", remark: r.remark }])));
  }

  const rows = marks.data?.rows ?? [];
  const changed = rows.filter((r) => {
    const d = drafts[r.studentId];
    return d && (d.ca !== (r.ca?.toString() ?? "") || d.exam !== (r.exam?.toString() ?? "") || d.remark !== r.remark);
  });
  const invalid = changed.filter((r) => cellError(drafts[r.studentId]!.ca, 30) || cellError(drafts[r.studentId]!.exam, 70));
  const totals = rows.map((r) => {
    const d = drafts[r.studentId];
    return d && !cellError(d.ca, 30) && !cellError(d.exam, 70) ? Number(d.ca) + Number(d.exam) : null;
  });
  const filled = totals.filter((t): t is number => t !== null);
  const avg = filled.length ? (filled.reduce((a, b) => a + b, 0) / filled.length).toFixed(1) : "-";
  const passRate = filled.length ? Math.round((filled.filter((t) => t >= 50).length / filled.length) * 100) : 0;

  const save = useMutation({
    mutationFn: () =>
      api<{ message: string }>("/staff/marks", {
        method: "PUT",
        json: {
          termId: term,
          subjectId: marks.data!.subject!.id,
          entries: changed.map((r) => ({ studentId: r.studentId, ca: Number(drafts[r.studentId]!.ca), exam: Number(drafts[r.studentId]!.exam), remark: drafts[r.studentId]!.remark || undefined })),
        },
      }),
    onSuccess: (r) => {
      toast.success("Marks saved", { description: `${r.message} Dashboards and parent views are updated.` });
      setLoadedKey("");
      qc.invalidateQueries({ queryKey: ["staff-marks"] });
      qc.invalidateQueries({ queryKey: ["staff-overview"] });
      qc.invalidateQueries({ queryKey: ["staff-students"] });
      qc.invalidateQueries({ queryKey: ["results"] });
    },
    onError: (e) => toast.error("Couldn't save marks", { description: (e as Error).message }),
  });

  const set = (id: string, field: keyof Draft, v: string) => setDrafts((d) => ({ ...d, [id]: { ...d[id]!, [field]: v } }));
  const confirmLeave = (fn: () => void) => {
    if (changed.length && !window.confirm(`You have ${changed.length} unsaved change${changed.length === 1 ? "" : "s"}. Discard them?`)) return;
    fn();
  };

  return (
    <div className="pb-24">
      <StaffPageHeader title="Mark" accent="entry" subtitle="Each subject is marked out of 100: continuous assessment out of 30 plus the end-of-term exam out of 70. Totals and grades update as you type." />

      <div className="mt-6 flex flex-wrap gap-2">
        {classes.data ? (
          <>
            <Select value={term} onValueChange={(v) => confirmLeave(() => setTermId(v))}>
              <SelectTrigger className="h-11" aria-label="Term">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {classes.data.terms.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={className} onValueChange={(v) => confirmLeave(() => { setClassName(v); setSubjectId(undefined); })}>
              <SelectTrigger className="h-11" aria-label="Class">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="max-h-72">
                {classes.data.classes.map((c) => (
                  <SelectItem key={c.className} value={c.className}>
                    Class {c.className} · {c.formLabel}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {marks.data?.subject && (
              <Select value={marks.data.subject.id} onValueChange={(v) => confirmLeave(() => setSubjectId(v))}>
                <SelectTrigger className="h-11" aria-label="Subject">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="max-h-72">
                  {marks.data.subjects.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </>
        ) : (
          <Skeleton className="h-11 w-96" />
        )}
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3">
        {[
          ["Students", rows.length.toString()],
          ["Subject average", avg === "-" ? "-" : `${avg}%`],
          ["Passing (50+)", `${passRate}%`],
        ].map(([l, v], i) => (
          <div key={l} className={cn("rounded-[22px] p-4 sm:p-5", i === 0 ? "bg-navy text-white" : "border border-line bg-white")}>
            <div className={cn("text-sm", i === 0 ? "text-white/70" : "text-muted-ink")}>{l}</div>
            <div className="mt-2 font-display text-3xl font-bold tracking-tight">{v}</div>
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-[28px] border border-line bg-white p-2 sm:p-3">
        {!marks.data ? (
          <Skeleton className="h-[480px]" />
        ) : rows.length === 0 ? (
          <p className="p-8 text-center text-muted-ink">No students in this class take that subject yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="bg-[#eef2f9] text-left text-[11px] font-bold tracking-[0.1em] text-subtle uppercase">
                  <th className="rounded-l-2xl px-4 py-3">Student</th>
                  <th className="px-3 py-3">CA /30</th>
                  <th className="px-3 py-3">Exam /70</th>
                  <th className="px-3 py-3">Total</th>
                  <th className="px-3 py-3">Grade</th>
                  <th className="rounded-r-2xl px-3 py-3">Teacher&apos;s remark</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => {
                  const d = drafts[r.studentId] ?? { ca: "", exam: "", remark: "" };
                  const caErr = cellError(d.ca, 30);
                  const exErr = cellError(d.exam, 70);
                  const total = totals[i];
                  const dirty = changed.includes(r);
                  return (
                    <tr key={r.studentId} className={cn("border-b border-line transition-colors last:border-0", dirty && "bg-sand-wash/60")}>
                      <td className="px-4 py-2.5">
                        <div className="font-semibold">{r.name}</div>
                        <div className="font-mono text-[11px] text-subtle">{r.admissionNo}</div>
                      </td>
                      {(["ca", "exam"] as const).map((f) => {
                        const err = f === "ca" ? caErr : exErr;
                        const showErr = dirty && err;
                        return (
                          <td key={f} className="px-3 py-2.5">
                            <input
                              inputMode="numeric"
                              aria-label={`${f === "ca" ? "CA" : "Exam"} for ${r.name}`}
                              aria-invalid={!!showErr}
                              value={d[f]}
                              onChange={(e) => set(r.studentId, f, e.target.value.replace(/[^\d]/g, "").slice(0, 2))}
                              className={cn(
                                "h-10 w-16 rounded-xl border bg-[#f8fafd] px-3 text-center font-semibold outline-none transition focus:border-navy focus:bg-white focus:ring-4 focus:ring-navy/10",
                                showErr ? "border-clay bg-clay-soft/40" : "border-line-strong",
                              )}
                            />
                            {showErr && <div className="mt-1 text-[11px] font-medium text-clay">{err}</div>}
                          </td>
                        );
                      })}
                      <td className="px-3 py-2.5 font-display text-lg font-bold">{total ?? "-"}</td>
                      <td className="px-3 py-2.5">{total !== null ? <GradeChip grade={gradeOf(total)} /> : <span className="text-subtle">-</span>}</td>
                      <td className="px-3 py-2.5">
                        <input
                          aria-label={`Remark for ${r.name}`}
                          value={d.remark}
                          maxLength={80}
                          onChange={(e) => set(r.studentId, "remark", e.target.value)}
                          placeholder={total !== null ? "Auto: grade label" : ""}
                          className="h-10 w-full min-w-[180px] rounded-xl border border-line-strong bg-[#f8fafd] px-3 outline-none transition focus:border-navy focus:bg-white focus:ring-4 focus:ring-navy/10"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AnimatePresence>
        {changed.length > 0 && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ ease: EASE, duration: 0.4 }}
            className="fixed inset-x-3 bottom-4 z-40 mx-auto flex max-w-2xl flex-col gap-3 rounded-[24px] bg-navy p-3 pl-5 text-white shadow-float sm:flex-row sm:items-center sm:justify-between lg:left-[264px]"
          >
            <div className="flex items-center gap-2 text-sm">
              {invalid.length > 0 && <AlertCircle className="size-4 text-sand" />}
              {invalid.length > 0
                ? `Fix ${invalid.length} highlighted row${invalid.length === 1 ? "" : "s"} before saving`
                : `${changed.length} unsaved change${changed.length === 1 ? "" : "s"} in ${marks.data?.subject?.name}`}
            </div>
            <div className="flex gap-2">
              <Button variant="ghostLight" size="sm" className="h-10" onClick={() => setLoadedKey("")}>
                <RotateCcw /> Discard
              </Button>
              <Button variant="sand" size="sm" className="h-10" disabled={invalid.length > 0 || save.isPending} onClick={() => save.mutate()}>
                {save.isPending ? <Loader2 className="animate-spin" /> : <Save />} Save marks
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
