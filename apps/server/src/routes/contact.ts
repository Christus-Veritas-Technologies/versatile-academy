import { Hono } from "hono";
import { z } from "zod";
import { prisma } from "../db";
import { rateLimit } from "../lib/rate-limit";
import { validate } from "../lib/validate";

export const TOPICS = ["Admissions", "Fees & payments", "Results portal", "School tour", "Something else"] as const;

const contactSchema = z.object({
  firstName: z.string().trim().min(1, "Enter your first name").max(60),
  lastName: z.string().trim().min(1, "Enter your last name").max(60),
  email: z.string().trim().toLowerCase().email("Enter a valid email address").max(120),
  phone: z
    .string()
    .trim()
    .max(20)
    .refine((v) => v === "" || /^\+?[\d\s-]{9,16}$/.test(v), "Enter a valid phone number")
    .optional(),
  topic: z.enum(TOPICS, { error: "Choose what your message is about" }),
  message: z.string().trim().min(10, "Tell us a little more (at least 10 characters)").max(2000),
  wantsProspectus: z.boolean().optional().default(false),
  // Honeypot: real people never fill this in.
  website: z.string().max(0).optional(),
});

export const contact = new Hono().post(
  "/",
  rateLimit({ windowMs: 60_000, max: 5, key: "contact" }),
  validate("json", contactSchema),
  async (c) => {
    const { website: _hp, phone, ...data } = c.req.valid("json");
    await prisma.contactMessage.create({ data: { ...data, phone: phone || null } });
    return c.json({ ok: true, message: "Thanks! Someone from the office will get back to you within a day." }, 201);
  },
);
