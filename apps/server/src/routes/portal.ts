import { Hono } from "hono";
import { z } from "zod";
import { ADMISSION_RE, BRAND } from "../brand";
import { prisma } from "../db";
import { type AppEnv, hashPassword, requireAuth, STAFF_ROLES, verifyPassword } from "../lib/auth";
import { formLabel, GRADE_KEY, gradeFor, PASS_MARK, round1 } from "../lib/grades";
import { latestPublishedTerm, mean, previousTerm, rank, studentHistory, termData } from "../lib/stats";
import { rateLimit } from "../lib/rate-limit";
import { validate } from "../lib/validate";

const termLabel = (t: { year: number; number: number }) => `Term ${t.number}, ${t.year}`;

async function accessibleStudentIds(user: AppEnv["Variables"]["user"]) {
  if (STAFF_ROLES.includes(user.role)) return null; // all
  if (user.role === "STUDENT") return user.studentId ? [user.studentId] : [];
  const children = await prisma.student.findMany({
    where: { guardians: { some: { id: user.id } } },
    select: { id: true },
  });
  return children.map((c) => c.id);
}

export const portal = new Hono<AppEnv>()
  .use(requireAuth())

  .get("/children", async (c) => {
    const user = c.get("user");
    const ids = await accessibleStudentIds(user);
    const students = await prisma.student.findMany({
      where: ids === null ? { admissionNo: BRAND.sampleAdmissionNo } : { id: { in: ids } },
      orderBy: { form: "desc" },
      select: { id: true, firstName: true, lastName: true, form: true, className: true, admissionNo: true, photoUrl: true },
    });
    return c.json({
      students: students.map((s) => ({ ...s, formLabel: formLabel(s.form) })),
    });
  })

  .get("/terms", async (c) => {
    const terms = await prisma.term.findMany({
      where: { publishedAt: { not: null } },
      orderBy: [{ year: "desc" }, { number: "desc" }],
      select: { id: true, year: true, number: true, publishedAt: true },
    });
    return c.json({ terms: terms.map((t) => ({ ...t, label: termLabel(t) })) });
  })

  .get(
    "/results",
    validate("query", z.object({ studentId: z.string().min(1), termId: z.string().optional() })),
    async (c) => {
      const user = c.get("user");
      const { studentId, termId } = c.req.valid("query");

      const ids = await accessibleStudentIds(user);
      if (ids !== null && !ids.includes(studentId)) {
        return c.json({ error: "You can only view results for your own children." }, 403);
      }

      const term = termId
        ? await prisma.term.findFirst({ where: { id: termId, publishedAt: { not: null } } })
        : await latestPublishedTerm();
      if (!term) return c.json({ error: "No published results yet." }, 404);

      const student = await prisma.student.findUnique({ where: { id: studentId } });
      if (!student) return c.json({ error: "Student not found." }, 404);

      const [results, report, classmates, data, prev] = await Promise.all([
        prisma.result.findMany({
          where: { studentId, termId: term.id },
          include: { subject: true },
          orderBy: { subject: { order: "asc" } },
        }),
        prisma.termReport.findUnique({ where: { studentId_termId: { studentId, termId: term.id } } }),
        prisma.student.findMany({ where: { className: student.className }, select: { id: true } }),
        termData(term.id),
        previousTerm(term.id),
      ]);

      if (results.length === 0) {
        return c.json({ error: `Results for ${termLabel(term)} haven't been published for this student.` }, 404);
      }

      const classIds = new Set(classmates.map((s) => s.id));
      const classAvg = new Map<string, number>();
      for (const subjectId of new Set(results.map((r) => r.subjectId))) {
        classAvg.set(
          subjectId,
          mean(data.results.filter((r) => r.subjectId === subjectId && classIds.has(r.studentId)).map((r) => r.total)),
        );
      }

      const classAggs = [...data.perStudent.values()].filter((a) => classIds.has(a.studentId));
      const positions = rank(classAggs);
      const me = classAggs.find((a) => a.studentId === studentId)!;

      let prevAvg: number | null = null;
      if (prev) {
        const p = (await termData(prev.id)).perStudent.get(studentId);
        prevAvg = p ? p.avg : null;
      }

      const rows = results.map((r) => {
        const total = r.ca + r.exam;
        const g = gradeFor(total);
        return {
          subject: r.subject.name,
          ca: r.ca,
          exam: r.exam,
          total,
          grade: g.grade,
          remark: g.label,
          teacherRemark: r.remark,
          initials: r.initials,
          classAverage: Math.round(classAvg.get(r.subjectId) ?? 0),
        };
      });
      const best = rows.reduce((a, b) => (b.total > a.total ? b : a));
      const totalMarks = rows.reduce((s, r) => s + r.total, 0);

      return c.json({
        term: { id: term.id, year: term.year, number: term.number, label: termLabel(term), publishedAt: term.publishedAt },
        student: {
          id: student.id,
          name: `${student.firstName} ${student.lastName}`,
          firstName: student.firstName,
          admissionNo: student.admissionNo,
          form: student.form,
          formLabel: formLabel(student.form),
          className: student.className,
          classTeacher: student.classTeacher,
          classSize: classIds.size,
          photoUrl: student.photoUrl,
        },
        summary: {
          average: round1(me.avg),
          previousAverage: prevAvg === null ? null : round1(prevAvg),
          change: prevAvg === null ? null : round1(me.avg - prevAvg),
          position: positions.get(me)!,
          classSize: classAggs.length,
          totalMarks,
          maxMarks: rows.length * 100,
          subjects: rows.length,
          passed: rows.filter((r) => r.total >= PASS_MARK).length,
          bestSubject: { name: best.subject, total: best.total },
          daysPresent: report?.daysPresent ?? null,
          schoolDays: term.schoolDays,
          attendance: report ? Math.round((report.daysPresent / term.schoolDays) * 100) : null,
        },
        results: rows,
        comments: report
          ? {
              classTeacher: { text: report.classTeacherComment, by: student.classTeacher },
              head: { text: report.headComment, by: BRAND.headName },
              issuedOn: report.issuedOn,
            }
          : null,
        gradingKey: GRADE_KEY,
        nextTerm: { label: "Term 1", startsOn: "2027-01-13", note: "Term 1 fees are due by opening day." },
        reportNo: `${BRAND.admissionPrefix}-${String(term.year).slice(2)}-T${term.number}-${student.admissionNo.split("/")[2]}`,
      });
    },
  )

  .get("/history", validate("query", z.object({ studentId: z.string().min(1) })), async (c) => {
    const { studentId } = c.req.valid("query");
    const ids = await accessibleStudentIds(c.get("user"));
    if (ids !== null && !ids.includes(studentId)) return c.json({ error: "You can only view your own children." }, 403);
    const student = await prisma.student.findUnique({ where: { id: studentId }, select: { className: true } });
    if (!student) return c.json({ error: "Student not found." }, 404);
    return c.json({ history: await studentHistory(studentId, student.className) });
  })

  // ------------------------------------------------------------ profile
  .get("/profile", async (c) => {
    const me = await prisma.user.findUniqueOrThrow({
      where: { id: c.get("user").id },
      select: {
        fullName: true, email: true, phone: true, role: true, title: true, createdAt: true, lastLoginAt: true,
        children: { select: { id: true, firstName: true, lastName: true, admissionNo: true, form: true, className: true } },
        student: { select: { id: true, firstName: true, lastName: true, admissionNo: true, form: true, className: true } },
      },
    });
    const kids = me.role === "STUDENT" && me.student ? [me.student] : me.children;
    return c.json({
      profile: { fullName: me.fullName, email: me.email, phone: me.phone, role: me.role, title: me.title, memberSince: me.createdAt, lastLoginAt: me.lastLoginAt },
      children: kids.map((k) => ({ ...k, formLabel: formLabel(k.form) })),
    });
  })

  .patch(
    "/profile",
    validate(
      "json",
      z.object({
        fullName: z
          .string()
          .trim()
          .min(3, "Enter your full name")
          .max(80, "That name is too long")
          .regex(/^[\p{L}][\p{L}' .-]+$/u, "Use letters only")
          .refine((v) => v.split(/\s+/).length >= 2, "Enter your first and last name"),
        phone: z
          .string()
          .trim()
          .transform((v) => v.replace(/[\s-]/g, ""))
          .refine((v) => v === "" || /^(\+2637\d{8}|07\d{8}|\+26320\d{5,7})$/.test(v), "Use a Zimbabwean number, e.g. +263 77 123 4567")
          .transform((v) => (v === "" ? null : v.startsWith("0") ? `+263${v.slice(1)}` : v)),
      }),
    ),
    async (c) => {
      const data = c.req.valid("json");
      await prisma.user.update({ where: { id: c.get("user").id }, data });
      return c.json({ ok: true, message: "Your details are saved." });
    },
  )

  .post(
    "/password",
    rateLimit({ windowMs: 60_000, max: 6, key: "password" }),
    validate(
      "json",
      z
        .object({
          currentPassword: z.string().min(1, "Enter your current password"),
          newPassword: z.string().min(8, "Use at least 8 characters").max(72).regex(/\d/, "Include at least one number").regex(/[a-zA-Z]/, "Include at least one letter"),
          confirmPassword: z.string(),
        })
        .refine((d) => d.newPassword === d.confirmPassword, { path: ["confirmPassword"], message: "Passwords don't match" })
        .refine((d) => d.newPassword !== d.currentPassword, { path: ["newPassword"], message: "Choose a password you haven't used here" }),
    ),
    async (c) => {
      const { currentPassword, newPassword } = c.req.valid("json");
      const me = await prisma.user.findUniqueOrThrow({ where: { id: c.get("user").id } });
      if (!(await verifyPassword(currentPassword, me.passwordHash))) {
        return c.json({ error: "Please check the highlighted fields.", fields: { currentPassword: "That isn't your current password." } }, 422);
      }
      await prisma.user.update({ where: { id: me.id }, data: { passwordHash: await hashPassword(newPassword) } });
      return c.json({ ok: true, message: "Password changed. Use the new one next time you log in." });
    },
  )

  .post(
    "/children",
    rateLimit({ windowMs: 60_000, max: 8, key: "link-child" }),
    validate(
      "json",
      z.object({
        admissionNo: z.string().trim().toUpperCase().regex(ADMISSION_RE, `Use the format ${BRAND.sampleAdmissionNo}`),
        lastName: z.string().trim().min(2, "Enter your child's surname").max(40),
      }),
    ),
    async (c) => {
      const user = c.get("user");
      if (user.role !== "PARENT") return c.json({ error: "Only parent accounts can link children." }, 403);
      const { admissionNo, lastName } = c.req.valid("json");
      const student = await prisma.student.findUnique({ where: { admissionNo }, include: { guardians: { select: { id: true } } } });
      // Same message for "not found" and "wrong surname" so admission numbers can't be probed.
      if (!student || student.lastName.toLowerCase() !== lastName.toLowerCase()) {
        return c.json({ error: "Please check the highlighted fields.", fields: { admissionNo: "We couldn't match that admission number and surname." } }, 422);
      }
      if (student.guardians.some((g) => g.id === user.id)) {
        return c.json({ error: "Please check the highlighted fields.", fields: { admissionNo: `${student.firstName} is already linked to your account.` } }, 409);
      }
      await prisma.user.update({ where: { id: user.id }, data: { children: { connect: { id: student.id } } } });
      return c.json({ ok: true, message: `${student.firstName} ${student.lastName} is now linked to your account.` }, 201);
    },
  );
