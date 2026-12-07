import type { Metadata } from "next";
import { StudentsPage } from "@/components/staff/students-page";

export const metadata: Metadata = { title: "Students" };

export default function Page() {
  return <StudentsPage />;
}

// Rendered behind a client-side session check, so there is no static shell to validate.
export const instant = false;
