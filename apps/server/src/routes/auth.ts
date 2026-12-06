import { Hono } from "hono";
import { z } from "zod";
import { prisma } from "../db";
import {
  type AppEnv,
  endSession,
  hashPassword,
  publicUser,
  requireAuth,
  startSession,
  verifyPassword,
} from "../lib/auth";
import { rateLimit } from "../lib/rate-limit";
import { validate } from "../lib/validate";

import { ADMISSION_RE, BRAND } from "../brand";

const admissionNo = z
  .string()
  .trim()
  .toUpperCase()
  .regex(ADMISSION_RE, `Use the format ${BRAND.sampleAdmissionNo}`);

const phone = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s-]/g, ""))
  .refine((v) => v === "" || /^(\+2637\d{8}|07\d{8})$/.test(v), "Use a Zimbabwean mobile number, e.g. +263 77 123 4567")
  .transform((v) => (v === "" ? undefined : v.startsWith("0") ? `+263${v.slice(1)}` : v))
  .optional();

const password = z
  .string()
  .min(8, "Use at least 8 characters")
  .max(72, "Use 72 characters or fewer")
  .regex(/\d/, "Include at least one number")
  .regex(/[a-zA-Z]/, "Include at least one letter");

export const signupSchema = z
  .object({
    accountType: z.enum(["parent", "student"]),
    fullName: z
      .string()
      .trim()
      .min(3, "Enter your full name")
      .max(80, "That name is too long")
      .regex(/^[\p{L}][\p{L}' .-]+$/u, "Use letters only")
      .refine((v) => v.split(/\s+/).length >= 2, "Enter your first and last name"),
    admissionNo,
    email: z.string().trim().toLowerCase().email("Enter a valid email address").max(120),
    phone,
    password,
    confirmPassword: z.string(),
    agree: z.literal(true, { error: "Please accept the terms to continue" }),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords don't match",
  });

const loginSchema = z.object({
  identifier: z.string().trim().min(3, "Enter your admission number or email").max(120),
  password: z.string().min(1, "Enter your password").max(72),
  remember: z.boolean().optional().default(false),
});

export const auth = new Hono<AppEnv>()
  .post("/signup", rateLimit({ windowMs: 60_000, max: 10, key: "signup" }), validate("json", signupSchema), async (c) => {
    const data = c.req.valid("json");

    const student = await prisma.student.findUnique({
      where: { admissionNo: data.admissionNo },
      include: { account: { select: { id: true } } },
    });
    if (!student) {
      return c.json(
        { error: "Please check the highlighted fields.", fields: { admissionNo: "We couldn't find a student with that admission number." } },
        422,
      );
    }

    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      return c.json(
        { error: "Please check the highlighted fields.", fields: { email: "An account with this email already exists. Log in instead." } },
        409,
      );
    }

    if (data.accountType === "student") {
      if (student.account) {
        return c.json(
          { error: "Please check the highlighted fields.", fields: { admissionNo: "This student already has a portal account." } },
          409,
        );
      }
      if (!data.fullName.toLowerCase().includes(student.lastName.toLowerCase())) {
        return c.json(
          { error: "Please check the highlighted fields.", fields: { fullName: "Your name doesn't match the school's records for this admission number." } },
          422,
        );
      }
    }

    const user = await prisma.user.create({
      data: {
        email: data.email,
        phone: data.phone,
        fullName: data.fullName,
        role: data.accountType === "parent" ? "PARENT" : "STUDENT",
        title: data.accountType === "parent" ? "Parent" : "Student",
        passwordHash: await hashPassword(data.password),
        ...(data.accountType === "parent"
          ? { children: { connect: { id: student.id } } }
          : { studentId: student.id }),
      },
      select: { id: true, role: true, fullName: true, email: true, title: true, studentId: true },
    });

    await startSession(c, user.id, true);
    return c.json({ user: publicUser(user) }, 201);
  })

  .post("/login", rateLimit({ windowMs: 60_000, max: 12, key: "login" }), validate("json", loginSchema), async (c) => {
    const { identifier, password, remember } = c.req.valid("json");
    const id = identifier.toUpperCase();

    const user = ADMISSION_RE.test(id)
      ? await prisma.user.findFirst({ where: { role: "STUDENT", student: { admissionNo: id } } })
      : await prisma.user.findUnique({ where: { email: identifier.toLowerCase() } });

    const ok = user ? await verifyPassword(password, user.passwordHash) : false;
    if (!user || !ok) {
      return c.json({ error: "That admission number or email and password don't match our records." }, 401);
    }

    await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    await startSession(c, user.id, remember);
    return c.json({ user: publicUser(user) });
  })

  .post("/logout", (c) => {
    endSession(c);
    return c.json({ ok: true });
  })

  .get("/me", requireAuth(), (c) => c.json({ user: publicUser(c.get("user")) }));
