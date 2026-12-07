"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { FileStack, Loader2 } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { toast } from "sonner";
import { DownloadReportButton } from "@/components/pdf/download-report-button";
import { initials } from "@/components/portal/user-menu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { useClasses } from "@/lib/staff-api";
import { StaffPageHeader } from "./page-header";

type Row = { id: string; name: string; admissionNo: string; className: string; average: number | null; position: string | null; positionOf: number | null; status: string | null };

export function StaffReportCards() {
  const classes = useClasses();
  const [termId, setTermId] = React.useState<string>();
  const [className, setClassName] = React.useState("3B");
  const term = termId ?? classes.data?.terms[0]?.id;
  const cls = classes.data?.classes.find((c) => c.className === className);
  const [pack, setPack] = React.useState<{ done: number; total: number } | null>(null);

  const list = useQuery({
    queryKey: ["staff-students", term, "class", className],
    queryFn: () => api<{ students: Row[]; total: number }>(`/staff/students?termId=${term}&form=all&q=${className}&pageSize=50`),
    enabled: !!term,
    placeholderData: keepPreviousData,
  });
  const students = (list.data?.students ?? []).filter((s) => s.className === className);
  const termLabel = classes.data?.terms.find((t) => t.id === term)?.label;

  async function downloadPack() {
    if (!term || students.length === 0) return;
    setPack({ done: 0, total: students.length });
    const id = toast.loading(`Building ${students.length} report cards…`);
    try {
      const { downloadReportPack } = await import("@/lib/report-pdf");
      const n = await downloadReportPack(
        students.map((s) => s.id),
        term,
        `Class-${className}`,
        (done, total) => setPack({ done, total }),
      );
      toast.success("Class pack downloaded", { id, description: `${n} reports, two pages each.` });
    } catch (e) {
      toast.error("Couldn't build the class pack", { id, description: (e as Error).message });
    } finally {
      setPack(null);
    }
  }

  return (
    <div>
      <StaffPageHeader
        title="Report"
        accent="cards"
        subtitle="Download any student's branded two-page report, or the whole class as one PDF ready for printing."
        actions={
          <Button className="h-11" onClick={downloadPack} disabled={!!pack || students.length === 0}>
            {pack ? <Loader2 className="animate-spin" /> : <FileStack />}
            {pack ? `Building ${pack.done}/${pack.total}…` : `Download class ${className} pack`}
          </Button>
        }
      />
      <div className="mt-6 flex flex-wrap gap-2">
        {classes.data ? (
          <>
            <Select value={term} onValueChange={setTermId}>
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
            <Select value={className} onValueChange={setClassName}>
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
          </>
        ) : (
          <Skeleton className="h-11 w-72" />
        )}
      </div>
      {pack && <Progress value={(pack.done / pack.total) * 100} className="mt-4 h-2" indicatorClassName="bg-sand" />}

      <div className="mt-4 rounded-[28px] border border-line bg-white p-3 sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2 px-2 pb-3">
          <h2 className="font-display text-2xl font-bold tracking-tight">Class {className}</h2>
          <span className="text-sm text-muted-ink">
            {cls ? `${cls.formLabel} · ${cls.classTeacher} · ` : ""}
            {termLabel}
          </span>
        </div>
        {!list.data ? (
          <Skeleton className="h-96" />
        ) : students.length === 0 ? (
          <p className="p-8 text-center text-muted-ink">No results for this class in {termLabel}.</p>
        ) : (
          <ul className="divide-y divide-line">
            {students.map((s) => (
              <li key={s.id} className="flex flex-col gap-3 px-2 py-3 sm:flex-row sm:items-center">
                <Link href={`/staff/students/${s.id}`} className="flex flex-1 items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-full bg-sand-soft text-xs font-bold">{initials(s.name)}</span>
                  <span>
                    <span className="block font-bold hover:text-clay">{s.name}</span>
                    <span className="font-mono text-xs text-subtle">{s.admissionNo}</span>
                  </span>
                </Link>
                <div className="flex items-center gap-3 sm:w-auto">
                  <span className="w-16 font-display text-lg font-bold">{s.average !== null ? `${s.average}%` : "-"}</span>
                  {s.status && <Badge variant={s.status === "Top performer" ? "default" : s.status === "Needs support" ? "clay" : "mint"}>{s.status}</Badge>}
                  {term && <DownloadReportButton studentId={s.id} termId={term} label="PDF" variant="outline" size="sm" className="ml-auto h-9 sm:ml-2" />}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
