"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api } from "@/lib/api";
import { applyFieldErrors, useClasses } from "@/lib/staff-api";

const name = (l: string) => z.string().trim().min(2, `Enter the ${l}`).max(40).regex(/^[\p{L}][\p{L}' -]*$/u, "Use letters only");
const schema = z.object({
  firstName: name("first name"),
  lastName: name("last name"),
  className: z.string().min(1, "Choose a class"),
  classTeacher: z.string().trim().max(60).optional(),
});
type Values = z.infer<typeof schema>;

export function AddStudentDialog() {
  const [open, setOpen] = React.useState(false);
  const qc = useQueryClient();
  const router = useRouter();
  const classes = useClasses();
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { firstName: "", lastName: "", className: "", classTeacher: "" }, mode: "onTouched" });
  const className = useWatch({ control: form.control, name: "className" });
  const teacher = classes.data?.classes.find((c) => c.className === className)?.classTeacher;

  const create = useMutation({
    mutationFn: (v: Values) =>
      api<{ student: { id: string; admissionNo: string }; message: string }>("/staff/students", {
        method: "POST",
        json: { ...v, classTeacher: v.classTeacher || undefined },
      }),
    onSuccess: (r) => {
      toast.success("Student added", { description: r.message, action: { label: "Open", onClick: () => router.push(`/staff/students/${r.student.id}`) } });
      qc.invalidateQueries({ queryKey: ["staff-students"] });
      qc.invalidateQueries({ queryKey: ["staff-classes"] });
      form.reset();
      setOpen(false);
    },
    onError: (e) => {
      applyFieldErrors(e, form.setError as never);
      toast.error("Couldn't add the student", { description: (e as Error).message });
    },
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="h-11">
          <UserPlus /> Add student
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a student</DialogTitle>
          <DialogDescription>They get the next free admission number for this year, and parents can link to them straight away.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit((v) => create.mutate(v))} noValidate className="grid gap-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="firstName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>First name</FormLabel>
                    <FormControl>
                      <Input placeholder="Tariro" autoFocus {...field} />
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
                      <Input placeholder="Mushonga" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="className"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Class</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger className="h-[52px] w-full rounded-[14px] bg-[#f8fafd] px-4 text-[15px] font-normal">
                        <SelectValue placeholder="Choose a class" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="max-h-72">
                      {classes.data?.classes.map((c) => (
                        <SelectItem key={c.className} value={c.className}>
                          {c.className} · {c.formLabel} · {c.students} students
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {teacher && <FormDescription>Class teacher: {teacher}</FormDescription>}
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" size="lg" disabled={create.isPending}>
              {create.isPending ? <Loader2 className="animate-spin" /> : <UserPlus />}
              {create.isPending ? "Adding…" : "Add student"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
