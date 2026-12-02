import type { Metadata } from "next";
import { Suspense } from "react";
import { Overview } from "@/components/staff/overview";

export const metadata: Metadata = { title: "School overview" };

export default function StaffOverviewPage() {
  return (
    <Suspense>
      <Overview />
    </Suspense>
  );
}

// Rendered behind a client-side session check, so there is no static shell to validate.
export const instant = false;
