"use client";

import { api } from "@/lib/api";
import type { ResultsResponse } from "@/lib/portal-types";
import { SITE } from "@/lib/site";
import type { HistoryPoint, ReportData } from "@/components/pdf/report-document";

async function loadReport(studentId: string, termId?: string): Promise<ReportData> {
  const [results, { history }] = await Promise.all([
    api<ResultsResponse>(`/portal/results?studentId=${studentId}${termId ? `&termId=${termId}` : ""}`),
    api<{ history: HistoryPoint[] }>(`/portal/history?studentId=${studentId}`),
  ]);
  return { results, history };
}

async function render(reports: ReportData[]) {
  // The PDF engine is large, so it only loads when someone asks for a report.
  const [{ pdf }, { ReportDocument, registerPdfFonts }] = await Promise.all([import("@react-pdf/renderer"), import("@/components/pdf/report-document")]);
  registerPdfFonts(window.location.origin);
  return pdf(<ReportDocument reports={reports} logo={`${window.location.origin}/logo-pdf.png`} />).toBlob();
}

function save(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

const slug = (s: string) => s.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "");

/** Builds and downloads one student's two-page report. */
export async function downloadStudentReport(studentId: string, termId?: string) {
  const data = await loadReport(studentId, termId);
  const blob = await render([data]);
  const r = data.results;
  save(blob, `${SITE.shortName}-Report-${slug(r.student.name)}-T${r.term.number}-${r.term.year}.pdf`);
  return r;
}

/** Builds one PDF with every student's report, e.g. a whole class. */
export async function downloadReportPack(studentIds: string[], termId: string, name: string, onProgress?: (done: number, total: number) => void) {
  const reports: ReportData[] = [];
  let done = 0;
  // Small batches keep the API happy while still being quick.
  for (let i = 0; i < studentIds.length; i += 6) {
    const batch = await Promise.all(
      studentIds.slice(i, i + 6).map((id) =>
        loadReport(id, termId)
          .then((r) => {
            onProgress?.(++done, studentIds.length);
            return r;
          })
          .catch(() => null),
      ),
    );
    reports.push(...(batch.filter(Boolean) as ReportData[]));
  }
  if (reports.length === 0) throw new Error("None of these students have results for that term.");
  const blob = await render(reports);
  const t = reports[0]!.results.term;
  save(blob, `${SITE.shortName}-Reports-${slug(name)}-T${t.number}-${t.year}.pdf`);
  return reports.length;
}
