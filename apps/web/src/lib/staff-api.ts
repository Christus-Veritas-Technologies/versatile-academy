"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export type ClassInfo = { className: string; form: number; formLabel: string; classTeacher: string; students: number };
export type TermInfo = { id: string; year: number; number: number; label: string; publishedAt: string | null };

export function useClasses() {
  return useQuery({
    queryKey: ["staff-classes"],
    queryFn: () => api<{ classes: ClassInfo[]; terms: TermInfo[] }>("/staff/classes"),
    staleTime: 5 * 60_000,
  });
}

export function useBadges() {
  return useQuery({
    queryKey: ["staff-badges"],
    queryFn: () => api<{ newMessages: number; term: { id: string; label: string } | null }>("/staff/badges"),
    refetchInterval: 60_000,
  });
}

/** Applies `{ error, fields }` API errors onto a react-hook-form instance. */
export function applyFieldErrors(err: unknown, setError: (name: never, e: { message: string }) => void) {
  const fields = (err as { fields?: Record<string, string> }).fields;
  if (fields) for (const [k, v] of Object.entries(fields)) setError(k as never, { message: v });
}
