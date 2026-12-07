"use client";

import { FileDown, Loader2 } from "lucide-react";
import * as React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function DownloadReportButton({
  studentId,
  termId,
  label = "Download report (PDF)",
  className,
  variant = "default",
  size = "default",
}: {
  studentId: string;
  termId?: string;
  label?: string;
  className?: string;
  variant?: "default" | "sand" | "outline";
  size?: "default" | "sm" | "lg";
}) {
  const [busy, setBusy] = React.useState(false);
  async function go() {
    setBusy(true);
    const id = toast.loading("Preparing the report…", { description: "Building a branded two-page PDF." });
    try {
      const { downloadStudentReport } = await import("@/lib/report-pdf");
      const r = await downloadStudentReport(studentId, termId);
      toast.success("Report downloaded", { id, description: `${r.student.name} · ${r.term.label}` });
    } catch (e) {
      toast.error("Couldn't build the report", { id, description: (e as Error).message });
    } finally {
      setBusy(false);
    }
  }
  return (
    <Button onClick={go} disabled={busy} variant={variant} size={size} className={cn(size === "default" && "h-11", className)}>
      {busy ? <Loader2 className="animate-spin" /> : <FileDown />}
      {busy ? "Preparing PDF…" : label}
    </Button>
  );
}
