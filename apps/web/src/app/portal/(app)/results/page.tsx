import type { Metadata } from "next";
import { Suspense } from "react";
import { ResultsView, ResultsSkeleton } from "@/components/portal/results-view";

export const metadata: Metadata = { title: "Results · Results portal" };

export default function ResultsPage() {
  return (
    <Suspense fallback={<ResultsSkeleton />}>
      <ResultsView />
    </Suspense>
  );
}

// Rendered behind a client-side session check, so there is no static shell to validate.
export const instant = false;
