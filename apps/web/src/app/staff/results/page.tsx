import type { Metadata } from "next";
import { MarkEntry } from "@/components/staff/mark-entry";

export const metadata: Metadata = { title: "Mark entry" };

export default function Page() {
  return <MarkEntry />;
}

// Rendered behind a client-side session check, so there is no static shell to validate.
export const instant = false;
