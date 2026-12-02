import type { Metadata } from "next";
import { Suspense } from "react";
import { ReportCardView } from "@/components/portal/report-card";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Report cards · Results portal" };

export default function ReportCardsPage() {
  return (
    <Suspense fallback={<Skeleton className="mx-auto h-[1100px] max-w-[900px] rounded-[20px]" />}>
      <ReportCardView />
    </Suspense>
  );
}

// Rendered behind a client-side session check, so there is no static shell to validate.
export const instant = false;
