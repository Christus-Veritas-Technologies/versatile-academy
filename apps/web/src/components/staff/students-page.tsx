"use client";

import { Search } from "lucide-react";
import * as React from "react";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useBadges, useClasses } from "@/lib/staff-api";
import { AddStudentDialog } from "./add-student-dialog";
import { StudentsTable } from "./overview";
import { StaffPageHeader } from "./page-header";

export function StudentsPage() {
  const [search, setSearch] = React.useState("");
  const badges = useBadges();
  const classes = useClasses();
  const total = classes.data?.classes.reduce((n, c) => n + c.students, 0);
  return (
    <div>
      <StaffPageHeader
        title="Students"
        accent="directory"
        subtitle={total ? `${total} students across ${classes.data!.classes.length} classes. Open anyone to edit their details, see every term and download their report.` : undefined}
        actions={<AddStudentDialog />}
      />
      <div className="relative mt-7 max-w-[460px]">
        <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-subtle" />
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, admission number or class (e.g. 3B)" className="h-12 rounded-full border-line bg-white pl-11" />
      </div>
      {badges.data?.term ? <StudentsTable termId={badges.data.term.id} search={search} defaultForm="all" title="Everyone" /> : <Skeleton className="mt-4 h-[560px] rounded-[28px]" />}
    </div>
  );
}
