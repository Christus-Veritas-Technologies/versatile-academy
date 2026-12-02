"use client";

import { useQuery } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import type { Child, ResultsResponse, Term } from "@/lib/portal-types";

export function useChildren() {
  return useQuery({ queryKey: ["children"], queryFn: () => api<{ students: Child[] }>("/portal/children").then((r) => r.students) });
}
export function useTerms() {
  return useQuery({ queryKey: ["terms"], queryFn: () => api<{ terms: Term[] }>("/portal/terms").then((r) => r.terms) });
}
export function useResults(studentId?: string, termId?: string) {
  return useQuery({
    queryKey: ["results", studentId, termId ?? "latest"],
    queryFn: () => api<ResultsResponse>(`/portal/results?studentId=${studentId}${termId ? `&termId=${termId}` : ""}`),
    enabled: !!studentId,
    placeholderData: (prev) => prev,
  });
}

/** Keeps the selected child/term in the URL so views are shareable and survive refreshes. */
export function useSelection() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const children = useChildren();
  const terms = useTerms();
  const studentId = params.get("student") ?? children.data?.[0]?.id;
  const termId = params.get("term") ?? terms.data?.[0]?.id;
  const set = (next: { student?: string; term?: string }) => {
    const sp = new URLSearchParams(params.toString());
    if (next.student) sp.set("student", next.student);
    if (next.term) sp.set("term", next.term);
    router.replace(`${pathname}?${sp.toString()}`, { scroll: false });
  };
  return { studentId, termId, set, children, terms };
}
