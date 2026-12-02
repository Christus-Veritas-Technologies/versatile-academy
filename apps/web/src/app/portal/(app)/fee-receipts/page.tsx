import type { Metadata } from "next";
import { Suspense } from "react";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Fee receipts · Results portal" };

export default function Page() {
  return (
    <Suspense>
      <ComingSoon feature="Fee receipts" backHref="/portal/results" backLabel="Back to results" />
    </Suspense>
  );
}

// Rendered behind a client-side session check, so there is no static shell to validate.
export const instant = false;
