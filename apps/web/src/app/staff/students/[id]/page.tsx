import type { Metadata } from "next";
import { StudentDetail } from "@/components/staff/student-detail";

export const metadata: Metadata = { title: "Student" };

export default async function Page({ params }: PageProps<"/staff/students/[id]">) {
  const { id } = await params;
  return <StudentDetail id={id} />;
}

// Rendered behind a client-side session check, so there is no static shell to validate.
export const instant = false;
