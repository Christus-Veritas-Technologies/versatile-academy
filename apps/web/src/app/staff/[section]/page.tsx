import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ComingSoon } from "@/components/coming-soon";

const SECTIONS: Record<string, string> = {
  students: "Students",
  classes: "Classes",
  results: "Results & mark sheets",
  teachers: "Teachers",
  attendance: "Attendance",
  "report-cards": "Report cards",
  messages: "Messages",
};

export function generateStaticParams() {
  return Object.keys(SECTIONS).map((section) => ({ section }));
}

export const metadata: Metadata = { title: "Coming soon" };

export default async function StaffSectionPage({ params }: PageProps<"/staff/[section]">) {
  const { section } = await params;
  const name = SECTIONS[section];
  if (!name) notFound();
  return (
    <Suspense>
      <ComingSoon feature={`The ${name} workspace`} backHref="/staff" backLabel="Back to overview" />
    </Suspense>
  );
}

// Rendered behind a client-side session check, so there is no static shell to validate.
export const instant = false;
