"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, Loader2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { EASE } from "@/components/motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { ApiError, api, type SessionUser } from "@/lib/api";
import { ADMISSION_RE, SITE, soon } from "@/lib/site";
import { cn } from "@/lib/utils";
import { AuthShell } from "./auth-shell";
import { PasswordInput } from "./password-input";

const schema = z
  .object({
    accountType: z.enum(["parent", "student"]),
    fullName: z
      .string()
      .trim()
      .min(3, "Enter your full name")
      .max(80, "That name is too long")
      .regex(/^[\p{L}][\p{L}' .-]+$/u, "Use letters only")
      .refine((v) => v.split(/\s+/).length >= 2, "Enter your first and last name"),
    admissionNo: z
      .string()
      .trim()
      .regex(ADMISSION_RE, `Use the format ${SITE.sampleAdmissionNo}`),
    email: z.string().trim().email("Enter a valid email address"),
    phone: z
      .string()
      .trim()
      .refine((v) => v === "" || /^(\+2637\d{8}|07\d{8})$/.test(v.replace(/[\s-]/g, "")), "Use a Zimbabwean mobile, e.g. +263 77 123 4567"),
    password: z.string().min(8, "Use at least 8 characters").regex(/\d/, "Include at least one number").regex(/[a-zA-Z]/, "Include at least one letter"),
    confirmPassword: z.string().min(1, "Confirm your password"),
    agree: z.boolean().refine((v) => v, "Please accept the terms to continue"),
  })
  .refine((d) => d.password === d.confirmPassword, { path: ["confirmPassword"], message: "Passwords don't match" });
type Values = z.infer<typeof schema>;

function strength(pw: string) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/\d/.test(pw) && /[a-zA-Z]/.test(pw)) s++;
  if (/[^a-zA-Z0-9]/.test(pw) || /[A-Z]/.test(pw)) s++;
  return s;
}

export function SignupView() {
  const router = useRouter();
  const qc = useQueryClient();
  const [error, setError] = React.useState<string | null>(null);
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { accountType: "parent", fullName: "", admissionNo: "", email: "", phone: "", password: "", confirmPassword: "", agree: false },
    mode: "onTouched",
  });
  const accountType = useWatch({ control: form.control, name: "accountType" });
  const pw = useWatch({ control: form.control, name: "password" });
  const score = strength(pw ?? "");

  async function onSubmit(values: Values) {
    setError(null);
    try {
      const { user } = await api<{ user: SessionUser }>("/auth/signup", {
        method: "POST",
        json: { ...values, admissionNo: values.admissionNo.toUpperCase(), phone: values.phone || undefined },
      });
      qc.setQueryData(["me"], user);
      toast.success("Your account is ready", { description: "Taking you to the latest results." });
      router.replace("/portal/results");
    } catch (e) {
      const err = e as ApiError;
      if (err.fields) for (const [k, v] of Object.entries(err.fields)) form.setError(k as keyof Values, { message: v }, { shouldFocus: true });
      setError(err.message);
    }
  }

  return (
    <AuthShell className="lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)]">
      <div className="relative hidden min-h-[700px] overflow-hidden rounded-[30px] bg-navy lg:block">
        <Image src="/images/portal-signup.jpg" alt="A parent and student reviewing results" fill priority sizes="520px" className="object-cover opacity-55 mix-blend-luminosity" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/60 to-navy/10" />
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.9, ease: EASE }}
          className="absolute right-0 bottom-0 left-0 p-9 text-white"
        >
          <Badge variant="sandStrong" className="tracking-[0.1em] uppercase">
            Results portal
          </Badge>
          <h2 className="mt-5 font-display text-[44px] font-bold leading-[1.02] tracking-[-0.04em]">
            Every result, every term, <span className="accent-serif text-sand">in one place.</span>
          </h2>
          <p className="mt-4 max-w-sm leading-relaxed text-[#c5d0ea]">See marks, teacher comments and report cards the moment they&apos;re released.</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {["Termly report cards", "Secure parent access"].map((t) => (
              <span key={t} className="rounded-full border border-white/30 px-4 py-2 text-sm font-semibold">
                {t}
              </span>
            ))}
          </div>
        </motion.div>
      </div>

      <div className="px-4 py-10 sm:px-10 lg:px-14 lg:py-14">
        <h1 className="font-display text-[38px] font-bold leading-none tracking-[-0.04em] sm:text-[48px]">Create your account</h1>
        <p className="mt-3 text-[15px] text-muted-ink">For parents, guardians and students of {SITE.name}.</p>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="mt-7 grid gap-5">
            <div role="tablist" aria-label="Account type" className="relative grid grid-cols-2 rounded-full bg-[#eaeff8] p-1">
              {(["parent", "student"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={accountType === t}
                  onClick={() => {
                    form.setValue("accountType", t);
                    form.clearErrors();
                    setError(null);
                  }}
                  className="relative h-11 rounded-full text-sm font-semibold sm:text-[15px]"
                >
                  {accountType === t && (
                    <motion.span layoutId="acct" className="absolute inset-0 rounded-full bg-navy" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
                  )}
                  <span className={cn("relative transition-colors", accountType === t ? "text-white" : "text-ink-soft")}>
                    {t === "parent" ? "I'm a parent or guardian" : "I'm a student"}
                  </span>
                </button>
              ))}
            </div>

            <AnimatePresence>
              {error && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                  <div className="flex items-start gap-3 rounded-2xl bg-clay-soft/60 p-4 text-sm text-clay">
                    <AlertCircle className="mt-0.5 size-4 shrink-0" />
                    {error}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="grid gap-5 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="fullName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full name</FormLabel>
                    <FormControl>
                      <Input placeholder={accountType === "parent" ? "Tendai Mlambo" : "Nyasha Mlambo"} autoComplete="name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="admissionNo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{accountType === "parent" ? "Child's admission number" : "Your admission number"}</FormLabel>
                    <FormControl>
                      <Input placeholder={SITE.sampleAdmissionNo} autoCapitalize="characters" {...field} onChange={(e) => field.onChange(e.target.value.toUpperCase())} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email address</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="you@example.com" autoComplete="email" {...field} />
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
                    <FormLabel>
                      Phone number <span className="font-normal text-subtle">(optional)</span>
                    </FormLabel>
                    <FormControl>
                      <Input type="tel" placeholder="+263 7X XXX XXXX" autoComplete="tel" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <PasswordInput placeholder="••••••••" autoComplete="new-password" {...field} />
                    </FormControl>
                    <div className="flex gap-1" aria-hidden>
                      {[0, 1, 2, 3].map((i) => (
                        <motion.span
                          key={i}
                          className="h-1 flex-1 rounded-full bg-[#e2e8f3]"
                          animate={{
                            backgroundColor: i < score ? (score <= 1 ? "#C1121F" : score === 2 ? "#E9A23B" : "#2f6b45") : "#e2e8f3",
                          }}
                        />
                      ))}
                    </div>
                    <FormDescription>At least 8 characters, including a number.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirm password</FormLabel>
                    <FormControl>
                      <PasswordInput placeholder="••••••••" autoComplete="new-password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="agree"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center gap-3">
                    <FormControl>
                      <Checkbox checked={field.value} onCheckedChange={(v) => field.onChange(v === true)} />
                    </FormControl>
                    <FormLabel className="font-normal text-muted-ink">
                      I agree to the{" "}
                      <Link href={soon("Terms of use")} className="font-semibold text-navy underline underline-offset-4">
                        terms of use
                      </Link>{" "}
                      and{" "}
                      <Link href={soon("Privacy policy")} className="font-semibold text-navy underline underline-offset-4">
                        privacy policy
                      </Link>
                    </FormLabel>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" size="lg" className="w-full" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? <Loader2 className="animate-spin" /> : null}
              {form.formState.isSubmitting ? "Creating your account…" : "Create account"}
            </Button>
            <p className="text-center text-[15px] text-muted-ink">
              Already have an account?{" "}
              <Link href="/portal/login" className="font-semibold text-clay hover:underline">
                Log in
              </Link>
            </p>
          </form>
        </Form>
      </div>
    </AuthShell>
  );
}
