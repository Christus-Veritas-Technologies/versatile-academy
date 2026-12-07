import type { Metadata } from "next";
import { StaffReportCards } from "@/components/staff/report-cards";

export const metadata: Metadata = { title: "Report cards" };

export default function Page() {
  return <StaffReportCards />;
}

// Rendered behind a client-side session check, so there is no static shell to validate.
export const instant = false;
