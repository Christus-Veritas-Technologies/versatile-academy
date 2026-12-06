"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, Check, KeyRound, Loader2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as React from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { EASE } from "@/components/motion";
import { Eyebrow } from "@/components/site/section-heading";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { ApiError, api, type SessionUser } from "@/lib/api";
import { ADMISSION_RE, SITE, soon } from "@/lib/site";
import { AuthShell } from "./auth-shell";
import { PasswordInput } from "./password-input";

const schema = z.object({
  identifier: z
    .string()
    .trim()
    .min(1, "Enter your admission number or email")
    .refine((v) => ADMISSION_RE.test(v) || z.string().email().safeParse(v).success, `Use an admission number like ${SITE.sampleAdmissionNo} or an email address`),
  password: z.string().min(1, "Enter your password"),
  remember: z.boolean(),
});
type Values = z.infer<typeof schema>;

export function LoginView() {
  const router = useRouter();
  const qc = useQueryClient();
  const [error, setError] = React.useState<string | null>(null);
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { identifier: "", password: "", remember: true },
    mode: "onTouched",
  });

  async function onSubmit(values: Values) {
    setError(null);
    try {
      const { user } = await api<{ user: SessionUser }>("/auth/login", { method: "POST", json: values });
      qc.setQueryData(["me"], user);
      toast.success(`Welcome back, ${user.fullName.split(" ").find((w) => !/\./.test(w)) ?? user.fullName}`);
      router.replace(user.isStaff ? "/staff" : "/portal/results");
    } catch (e) {
      const err = e as ApiError;
      if (err.fields) for (const [k, v] of Object.entries(err.fields)) form.setError(k as keyof Values, { message: v });
      setError(err.message);
    }
  }

  return (
    <AuthShell>
      <div className="flex flex-col justify-center px-4 py-10 sm:px-12 lg:px-20 lg:py-14">
        <Eyebrow>Results portal</Eyebrow>
        <h1 className="mt-4 font-display text-[44px] font-bold leading-none tracking-[-0.045em] sm:text-[56px]">
          Welcome <span className="accent-serif text-clay">back.</span>
        </h1>
        <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-muted-ink">Log in with your admission number or the email you registered with.</p>

        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <motion.div
                animate={{ x: [0, -8, 8, -5, 5, 0] }}
                transition={{ duration: 0.45 }}
                className="mt-6 flex items-start gap-3 rounded-2xl bg-clay-soft/60 p-4 text-sm text-clay"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                {error}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="mt-8 grid gap-5">
            <FormField
              control={form.control}
              name="identifier"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Admission number or email</FormLabel>
                  <FormControl>
                    <Input placeholder={SITE.sampleAdmissionNo} autoComplete="username" autoCapitalize="none" {...field} />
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
                  <div className="flex items-center justify-between">
                    <FormLabel>Password</FormLabel>
                    <Link href={soon("Password reset")} className="text-sm font-semibold text-clay hover:underline">
                      Forgot password?
                    </Link>
                  </div>
                  <FormControl>
                    <PasswordInput placeholder="••••••••" autoComplete="current-password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="remember"
              render={({ field }) => (
                <FormItem className="flex items-center gap-3">
                  <FormControl>
                    <Checkbox checked={field.value} onCheckedChange={(v) => field.onChange(v === true)} />
                  </FormControl>
                  <FormLabel className="font-normal text-muted-ink">Keep me logged in on this device</FormLabel>
                </FormItem>
              )}
            />
            <Button type="submit" size="lg" className="mt-1 w-full" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? <Loader2 className="animate-spin" /> : null}
              {form.formState.isSubmitting ? "Logging in…" : "Log in"}
            </Button>
          </form>
        </Form>

        <div className="my-6 flex items-center gap-4 text-sm text-subtle">
          <span className="h-px flex-1 bg-line" />
          or
          <span className="h-px flex-1 bg-line" />
        </div>
        <Button variant="outline" size="lg" className="w-full" onClick={() => toast("SMS login codes are coming soon", { description: "This is a demo. Use your password for now." })}>
          Get a one-time login code by SMS
        </Button>
        <p className="mt-6 text-center text-[15px] text-muted-ink">
          New to the portal?{" "}
          <Link href="/portal/signup" className="font-semibold text-clay hover:underline">
            Create an account
          </Link>
        </p>
        <DemoHint onPick={(id, pw) => { form.setValue("identifier", id, { shouldValidate: true }); form.setValue("password", pw, { shouldValidate: true }); }} />
      </div>

      <div className="relative hidden min-h-[640px] overflow-hidden rounded-[30px] stripes lg:block">
        <Image src="/images/portal-login.jpg" alt="A student studying" fill priority sizes="600px" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy/50 via-transparent to-transparent" />
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.8, ease: EASE }}
          className="absolute top-6 right-6 left-6 flex items-center gap-4 rounded-[22px] bg-white p-4 shadow-float"
        >
          <span className="grid size-12 place-items-center rounded-2xl bg-mint text-mint-ink">
            <Check className="size-5" strokeWidth={3} />
          </span>
          <div>
            <div className="text-[11px] font-bold tracking-[0.12em] text-mint-ink uppercase">Now available</div>
            <div className="font-bold">Term 3 results for 2026</div>
            <div className="text-sm text-muted-ink">Published 1 December 2026</div>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.8, ease: EASE }}
          className="absolute right-6 bottom-6 left-6 rounded-[22px] bg-navy p-6 text-white"
        >
          <div className="font-display text-2xl font-bold tracking-tight">
            Track progress <span className="accent-serif text-sand">term by term.</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#c5d0ea]">We&apos;ll send you an SMS and an email the moment new results are ready.</p>
        </motion.div>
      </div>
    </AuthShell>
  );
}

function DemoHint({ onPick }: { onPick: (id: string, pw: string) => void }) {
  const [open, setOpen] = React.useState(false);
  return (
    <div className="mt-8 rounded-2xl border border-dashed border-line-strong p-4 text-sm">
      <button type="button" onClick={() => setOpen((o) => !o)} className="flex w-full items-center gap-2 font-semibold text-navy">
        <KeyRound className="size-4 text-clay" />
        Trying the demo?
        <span className="ml-auto text-xs text-subtle">{open ? "Hide" : "Show"} demo logins</span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="grid gap-2 pt-4">
              {[
                { who: "Parent · Tendai Mlambo", id: "tendai.mlambo@example.com", pw: "Nyasha2026" },
                { who: "Student · Nyasha Mlambo", id: SITE.sampleAdmissionNo, pw: "Nyasha2026" },
              ].map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => onPick(d.id, d.pw)}
                  className="flex items-center justify-between rounded-xl bg-cream px-3 py-2.5 text-left transition hover:bg-sand-soft"
                >
                  <span>
                    <span className="block font-semibold">{d.who}</span>
                    <span className="text-xs text-subtle">
                      {d.id} · {d.pw}
                    </span>
                  </span>
                  <span className="text-xs font-semibold text-clay">Use →</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
