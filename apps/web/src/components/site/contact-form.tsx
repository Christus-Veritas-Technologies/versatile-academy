"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import * as React from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button, ButtonKnob } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { ApiError, api } from "@/lib/api";

const TOPICS = ["Admissions", "Fees & payments", "Results portal", "School tour", "Something else"] as const;

const schema = z.object({
  firstName: z.string().trim().min(1, "Enter your first name").max(60),
  lastName: z.string().trim().min(1, "Enter your last name").max(60),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z
    .string()
    .trim()
    .refine((v) => v === "" || /^\+?[\d\s-]{9,16}$/.test(v), "Enter a valid phone number"),
  topic: z.enum(TOPICS, { error: "Choose what your message is about" }),
  message: z.string().trim().min(10, "Tell us a little more (at least 10 characters)").max(2000, "Keep it under 2000 characters"),
  wantsProspectus: z.boolean(),
  website: z.string().max(0),
});
type Values = z.infer<typeof schema>;

export function ContactForm() {
  const params = useSearchParams();
  const initialTopic = TOPICS.find((t) => t === params.get("topic")) ?? "Admissions";
  const [sent, setSent] = React.useState<string | null>(null);

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { firstName: "", lastName: "", email: "", phone: "", topic: initialTopic, message: "", wantsProspectus: true, website: "" },
    mode: "onTouched",
  });

  React.useEffect(() => {
    form.setValue("topic", initialTopic);
  }, [initialTopic, form]);

  async function onSubmit(values: Values) {
    try {
      const res = await api<{ message: string }>("/contact", { method: "POST", json: values });
      setSent(values.firstName);
      toast.success("Message sent", { description: res.message });
      form.reset({ ...form.getValues(), message: "" });
    } catch (e) {
      const err = e as ApiError;
      if (err.fields) for (const [k, v] of Object.entries(err.fields)) form.setError(k as keyof Values, { message: v });
      toast.error("We couldn't send that", { description: err.message });
    }
  }

  return (
    <AnimatePresence mode="wait">
      {sent ? (
        <motion.div
          key="sent"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          className="mt-8 flex flex-col items-start rounded-[24px] bg-sand-wash p-8"
        >
          <motion.span initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 200, delay: 0.1 }}>
            <CheckCircle2 className="size-12 text-mint-ink" />
          </motion.span>
          <h3 className="mt-5 font-display text-2xl font-bold">Thank you, {sent}.</h3>
          <p className="mt-2 max-w-md leading-relaxed text-ink-soft">
            Your message is with the school office. Someone will get back to you within one working day.
          </p>
          <Button variant="outline" className="mt-6" onClick={() => setSent(null)}>
            Send another message
          </Button>
        </motion.div>
      ) : (
        <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="mt-8 grid gap-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="firstName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>First name</FormLabel>
                      <FormControl>
                        <Input placeholder="Tendai" autoComplete="given-name" {...field} />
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
                      <FormLabel>Last name</FormLabel>
                      <FormControl>
                        <Input placeholder="Mlambo" autoComplete="family-name" {...field} />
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
              </div>
              <FormField
                control={form.control}
                name="topic"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>What is this about?</FormLabel>
                    <FormControl>
                      <ToggleGroup type="single" value={field.value} onValueChange={(v) => v && field.onChange(v)} aria-label="Topic">
                        {TOPICS.map((t) => (
                          <ToggleGroupItem key={t} value={t}>
                            {t}
                          </ToggleGroupItem>
                        ))}
                      </ToggleGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Message</FormLabel>
                    <FormControl>
                      <Textarea rows={5} placeholder="Hi, I'd like to bring my daughter to see the school before she applies for Form 1. When is the next tour?" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <input type="text" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" {...form.register("website")} />
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <FormField
                  control={form.control}
                  name="wantsProspectus"
                  render={({ field }) => (
                    <FormItem className="flex items-center gap-3">
                      <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={(v) => field.onChange(v === true)} />
                      </FormControl>
                      <FormLabel className="font-normal text-muted-ink">Send me the 2027 prospectus</FormLabel>
                    </FormItem>
                  )}
                />
                <Button type="submit" size="lg" className="pr-6" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? (
                    <>
                      <Loader2 className="animate-spin" /> Sending…
                    </>
                  ) : (
                    <>
                      Send message
                      <ButtonKnob />
                    </>
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
