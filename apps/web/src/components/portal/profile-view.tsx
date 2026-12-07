"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { KeyRound, Link2, Loader2, Save } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { EASE } from "@/components/motion";
import { DownloadReportButton } from "@/components/pdf/download-report-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { ADMISSION_RE, SITE } from "@/lib/site";
import { applyFieldErrors } from "@/lib/staff-api";
import { PasswordInput } from "./password-input";
import { initials } from "./user-menu";

type Profile = {
  profile: { fullName: string; email: string | null; phone: string | null; role: string; title: string | null; memberSince: string; lastLoginAt: string | null };
  children: { id: string; firstName: string; lastName: string; admissionNo: string; formLabel: string; className: string }[];
};

const detailsSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(3, "Enter your full name")
    .max(80)
    .regex(/^[\p{L}][\p{L}' .-]+$/u, "Use letters only")
    .refine((v) => v.split(/\s+/).length >= 2, "Enter your first and last name"),
  phone: z
    .string()
    .trim()
    .refine((v) => v === "" || /^(\+2637\d{8}|07\d{8}|\+26320\d{5,7})$/.test(v.replace(/[\s-]/g, "")), "Use a Zimbabwean number, e.g. +263 77 123 4567"),
});
const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: z.string().min(8, "Use at least 8 characters").regex(/\d/, "Include at least one number").regex(/[a-zA-Z]/, "Include at least one letter"),
    confirmPassword: z.string().min(1, "Confirm the new password"),
  })
  .refine((d) => d.newPassword === d.confirmPassword, { path: ["confirmPassword"], message: "Passwords don't match" });
const linkSchema = z.object({
  admissionNo: z.string().trim().regex(ADMISSION_RE, `Use the format ${SITE.sampleAdmissionNo}`),
  lastName: z.string().trim().min(2, "Enter your child's surname"),
});

const card = "rounded-[28px] border border-line bg-white p-5 sm:p-7";
const kicker = "text-[11px] font-bold tracking-[0.14em] text-clay uppercase";

export function ProfileView() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["profile"], queryFn: () => api<Profile>("/portal/profile") });
  if (!q.data) return <Skeleton className="h-[560px] rounded-[28px]" />;
  const { profile, children } = q.data;
  const isParent = profile.role === "PARENT";
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["profile"] });
    qc.invalidateQueries({ queryKey: ["children"] });
    qc.invalidateQueries({ queryKey: ["me"] });
  };

  return (
    <div className="mx-auto max-w-[1100px]">
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ ease: EASE, duration: 0.6 }} className="flex items-center gap-5">
        <span className="grid size-16 place-items-center rounded-full bg-navy font-display text-xl font-bold text-white sm:size-20">{initials(profile.fullName)}</span>
        <div>
          <h1 className="font-display text-[34px] font-bold leading-none tracking-[-0.04em] sm:text-[44px]">
            Your <span className="accent-serif text-clay">profile</span>
          </h1>
          <p className="mt-2 text-sm text-muted-ink">
            {profile.email ?? "Student account"} · member since {new Date(profile.memberSince).toLocaleDateString("en-GB", { month: "long", year: "numeric" })}
          </p>
        </div>
      </motion.div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          <div className={card}>
            <div className={kicker}>{isParent ? "Your children" : "Your record"}</div>
            <ul className="mt-4 space-y-3">
              {children.map((c) => (
                <li key={c.id} className="flex flex-wrap items-center gap-3 rounded-[20px] bg-cream p-3">
                  <span className="grid size-11 place-items-center rounded-full bg-sand text-sm font-bold text-white">{initials(`${c.firstName} ${c.lastName}`)}</span>
                  <div className="min-w-0 flex-1">
                    <Link href={`/portal/results?student=${c.id}`} className="font-bold hover:text-clay">
                      {c.firstName} {c.lastName}
                    </Link>
                    <div className="text-xs text-muted-ink">
                      {c.admissionNo} · {c.formLabel} · Class {c.className}
                    </div>
                  </div>
                  <DownloadReportButton studentId={c.id} label="Latest report" variant="outline" size="sm" className="h-9" />
                </li>
              ))}
            </ul>
            {isParent && <LinkChild onLinked={refresh} />}
          </div>
        </div>
        <div className="space-y-4">
          {isParent && <Details profile={profile} onSaved={refresh} />}
          <ChangePassword />
        </div>
      </div>
    </div>
  );
}

function Details({ profile, onSaved }: { profile: Profile["profile"]; onSaved: () => void }) {
  // Memoised so the form only resets when the saved profile changes, not on every render.
  const values = React.useMemo(() => ({ fullName: profile.fullName, phone: profile.phone ?? "" }), [profile.fullName, profile.phone]);
  const form = useForm<z.infer<typeof detailsSchema>>({ resolver: zodResolver(detailsSchema), values, resetOptions: { keepDirtyValues: true }, mode: "onTouched" });
  const m = useMutation({
    mutationFn: (v: z.infer<typeof detailsSchema>) => api<{ message: string }>("/portal/profile", { method: "PATCH", json: v }),
    onSuccess: (r, saved) => {
      form.reset(saved);
      toast.success(r.message);
      onSaved();
    },
    onError: (e) => {
      applyFieldErrors(e, form.setError as never);
      toast.error("Couldn't save", { description: (e as Error).message });
    },
  });
  return (
    <div className={card}>
      <div className={kicker}>Your details</div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit((v) => m.mutate(v))} noValidate className="mt-4 grid gap-4">
          <FormField
            control={form.control}
            name="fullName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Full name</FormLabel>
                <FormControl>
                  <Input autoComplete="name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Phone number</FormLabel>
                <FormControl>
                  <Input type="tel" placeholder="+263 7X XXX XXXX" autoComplete="tel" {...field} />
                </FormControl>
                <FormDescription>We&apos;ll text you when new results are published.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <div>
            <div className="text-sm font-semibold">Email</div>
            <div className="mt-1 text-sm text-muted-ink">{profile.email} · contact the school office to change it</div>
          </div>
          <Button type="submit" disabled={m.isPending || !form.formState.isDirty}>
            {m.isPending ? <Loader2 className="animate-spin" /> : <Save />} Save details
          </Button>
        </form>
      </Form>
    </div>
  );
}

function ChangePassword() {
  const form = useForm<z.infer<typeof passwordSchema>>({ resolver: zodResolver(passwordSchema), defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" }, mode: "onTouched" });
  const m = useMutation({
    mutationFn: (v: z.infer<typeof passwordSchema>) => api<{ message: string }>("/portal/password", { method: "POST", json: v }),
    onSuccess: (r) => {
      toast.success("Password changed", { description: r.message });
      form.reset();
    },
    onError: (e) => {
      applyFieldErrors(e, form.setError as never);
      toast.error("Couldn't change the password", { description: (e as Error).message });
    },
  });
  return (
    <div className={card}>
      <div className={kicker}>Change password</div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit((v) => m.mutate(v))} noValidate className="mt-4 grid gap-4">
          <FormField
            control={form.control}
            name="currentPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Current password</FormLabel>
                <FormControl>
                  <PasswordInput autoComplete="current-password" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="newPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>New password</FormLabel>
                  <FormControl>
                    <PasswordInput autoComplete="new-password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Confirm new password</FormLabel>
                  <FormControl>
                    <PasswordInput autoComplete="new-password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <Button type="submit" variant="outline" disabled={m.isPending}>
            {m.isPending ? <Loader2 className="animate-spin" /> : <KeyRound />} Change password
          </Button>
        </form>
      </Form>
    </div>
  );
}

function LinkChild({ onLinked }: { onLinked: () => void }) {
  const form = useForm<z.infer<typeof linkSchema>>({ resolver: zodResolver(linkSchema), defaultValues: { admissionNo: "", lastName: "" }, mode: "onTouched" });
  const m = useMutation({
    mutationFn: (v: z.infer<typeof linkSchema>) => api<{ message: string }>("/portal/children", { method: "POST", json: { ...v, admissionNo: v.admissionNo.toUpperCase() } }),
    onSuccess: (r) => {
      toast.success("Child linked", { description: r.message });
      form.reset();
      onLinked();
    },
    onError: (e) => {
      applyFieldErrors(e, form.setError as never);
      toast.error("Couldn't link that child", { description: (e as Error).message });
    },
  });
  return (
    <div className="mt-5 border-t border-line pt-5">
      <div className="flex items-center gap-2 font-semibold">
        <Link2 className="size-4 text-clay" /> Link another child
        <Badge variant="sand" className="ml-1">
          Uses their admission number
        </Badge>
      </div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit((v) => m.mutate(v))} noValidate className="mt-4 grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-start">
          <FormField
            control={form.control}
            name="admissionNo"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Admission number</FormLabel>
                <FormControl>
                  <Input placeholder={SITE.sampleAdmissionNo} {...field} onChange={(e) => field.onChange(e.target.value.toUpperCase())} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="lastName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Child&apos;s surname</FormLabel>
                <FormControl>
                  <Input placeholder="Mlambo" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" className="h-[52px] sm:mt-[30px]" disabled={m.isPending}>
            {m.isPending ? <Loader2 className="animate-spin" /> : <Link2 />} Link
          </Button>
        </form>
      </Form>
    </div>
  );
}
