import { Hono } from "hono";
import { z } from "zod";
import { BRAND } from "../brand";
import { prisma } from "../db";
import { type AppEnv, requireAuth, STAFF_ROLES } from "../lib/auth";
import { formLabel, gradeFor } from "../lib/grades";
import { clearStatsCache, latestPublishedTerm, studentHistory } from "../lib/stats";
import { validate } from "../lib/validate";

const FORM_OF_CLASS = (className: string) => {
  if (className.startsWith("L6")) return 5;
  if (className.startsWith("U6")) return 6;
  return Number(className[0]);
};

const nameField = (label: string) =>
  z
    .string()
    .trim()
    .min(2, `Enter the ${label}`)
    .max(40, "That name is too long")
    .regex(/^[\p{L}][\p{L}' -]*$/u, "Use letters only");

const studentSchema = z.object({
  firstName: nameField("first name"),
  lastName: nameField("last name"),
  className: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^([1-4][A-Z]|[LU]6[A-Z])$/, "Choose a class, e.g. 3B or L6A"),
  classTeacher: z.string().trim().min(3, "Enter the class teacher").max(60).optional(),
  enrolledYear: z.coerce.number().int().min(2005).max(2030).optional(),
});

const initialsOf = (name: string) =>
  name
    .replace(/^(Mrs?\.?|Ms\.?|Dr\.?)\s+/i, "")
    .split(/\s+/)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join(".") + ".";

async function nextAdmissionNo(year: number) {
  const rows = await prisma.student.findMany({
    where: { admissionNo: { startsWith: `${BRAND.admissionPrefix}/${year}/` } },
    select: { admissionNo: true },
  });
  const max = rows.reduce((m, r) => Math.max(m, Number(r.admissionNo.split("/")[2]) || 0), 0);
  return `${BRAND.admissionPrefix}/${year}/${String(max + 1).padStart(4, "0")}`;
}

/** Subjects a class takes: everything any of its students has been marked in. */
async function classSubjects(className: string) {
  const rows = await prisma.result.findMany({
    where: { student: { className } },
    distinct: ["subjectId"],
    select: { subject: { select: { id: true, name: true, level: true, order: true } } },
  });
  return rows.map((r) => r.subject).sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
}

export const manage = new Hono<AppEnv>()
  .use(requireAuth(STAFF_ROLES))

  // ---------------------------------------------------------------- classes
  .get("/classes", async (c) => {
    const groups = await prisma.student.groupBy({ by: ["className", "form", "classTeacher"], _count: { _all: true } });
    // One entry per class; if students disagree on the class teacher, the most common name wins.
    const byClass = new Map<string, { className: string; form: number; formLabel: string; classTeacher: string; students: number; top: number }>();
    for (const g of groups) {
      const cur = byClass.get(g.className);
      if (!cur) {
        byClass.set(g.className, { className: g.className, form: g.form, formLabel: formLabel(g.form), classTeacher: g.classTeacher, students: g._count._all, top: g._count._all });
      } else {
        cur.students += g._count._all;
        if (g._count._all > cur.top) Object.assign(cur, { classTeacher: g.classTeacher, top: g._count._all });
      }
    }
    const classes = [...byClass.values()]
      .map(({ top: _top, ...c }) => c)
      .sort((a, b) => a.form - b.form || a.className.localeCompare(b.className));
    const terms = await prisma.term.findMany({ orderBy: [{ year: "desc" }, { number: "desc" }], select: { id: true, year: true, number: true, publishedAt: true } });
    return c.json({ classes, terms: terms.map((t) => ({ ...t, label: `Term ${t.number}, ${t.year}` })) });
  })

  // ---------------------------------------------------------------- mark entry
  .get(
    "/marks",
    validate("query", z.object({ termId: z.string().min(1), className: z.string().min(1), subjectId: z.string().optional() })),
    async (c) => {
      const { termId, className, subjectId } = c.req.valid("query");
      const subjects = await classSubjects(className);
      const subject = subjects.find((s) => s.id === subjectId) ?? subjects[0];
      if (!subject) return c.json({ subjects: [], subject: null, rows: [] });

      const students = await prisma.student.findMany({
        where: { className },
        orderBy: [{ firstName: "asc" }, { lastName: "asc" }],
        include: {
          results: { where: { subjectId: subject.id }, select: { termId: true, ca: true, exam: true, remark: true } },
        },
      });
      // A Level classes mix subject combinations: only list students who take this subject.
      const takes = (s: (typeof students)[number]) => s.form <= 4 || s.results.length > 0;
      const rows = students.filter(takes).map((s) => {
        const r = s.results.find((x) => x.termId === termId);
        const total = r ? r.ca + r.exam : null;
        return {
          studentId: s.id,
          name: `${s.firstName} ${s.lastName}`,
          admissionNo: s.admissionNo,
          ca: r?.ca ?? null,
          exam: r?.exam ?? null,
          remark: r?.remark ?? "",
          total,
          grade: total === null ? null : gradeFor(total).grade,
        };
      });
      return c.json({ subjects, subject, rows });
    },
  )

  .put(
    "/marks",
    validate(
      "json",
      z.object({
        termId: z.string().min(1),
        subjectId: z.string().min(1),
        entries: z
          .array(
            z.object({
              studentId: z.string().min(1),
              ca: z.number().int("Whole numbers only").min(0, "CA can't be negative").max(30, "CA is out of 30"),
              exam: z.number().int("Whole numbers only").min(0, "Exam can't be negative").max(70, "Exam is out of 70"),
              remark: z.string().trim().max(80, "Keep remarks under 80 characters").optional(),
            }),
          )
          .min(1, "There are no marks to save")
          .max(80),
      }),
    ),
    async (c) => {
      const user = c.get("user");
      const { termId, subjectId, entries } = c.req.valid("json");
      const [term, subject] = await Promise.all([
        prisma.term.findUnique({ where: { id: termId } }),
        prisma.subject.findUnique({ where: { id: subjectId } }),
      ]);
      if (!term || !subject) return c.json({ error: "That term or subject no longer exists." }, 404);

      const initials = initialsOf(user.fullName);
      await prisma.$transaction(
        entries.map((e) => {
          const remark = e.remark || gradeFor(e.ca + e.exam).label;
          return prisma.result.upsert({
            where: { studentId_subjectId_termId: { studentId: e.studentId, subjectId, termId } },
            create: { studentId: e.studentId, subjectId, termId, ca: e.ca, exam: e.exam, remark, initials },
            update: { ca: e.ca, exam: e.exam, remark },
          });
        }),
      );
      clearStatsCache();
      return c.json({ ok: true, saved: entries.length, message: `Saved ${entries.length} ${subject.name} marks for Term ${term.number}, ${term.year}.` });
    },
  )

  // ---------------------------------------------------------------- students
  .get("/students/:id", async (c) => {
    const id = c.req.param("id");
    const student = await prisma.student.findUnique({
      where: { id },
      include: {
        guardians: { select: { id: true, fullName: true, email: true, phone: true } },
        account: { select: { id: true, lastLoginAt: true } },
      },
    });
    if (!student) return c.json({ error: "Student not found." }, 404);

    const history = await studentHistory(id, student.className);
    return c.json({
      student: {
        id: student.id,
        firstName: student.firstName,
        lastName: student.lastName,
        name: `${student.firstName} ${student.lastName}`,
        admissionNo: student.admissionNo,
        form: student.form,
        formLabel: formLabel(student.form),
        className: student.className,
        classTeacher: student.classTeacher,
        enrolledYear: student.enrolledYear,
        hasPortalAccount: !!student.account,
      },
      guardians: student.guardians,
      history,
    });
  })

  .post("/students", validate("json", studentSchema), async (c) => {
    const data = c.req.valid("json");
    const year = data.enrolledYear ?? new Date().getFullYear();
    const sameClass = await prisma.student.findFirst({ where: { className: data.className }, select: { classTeacher: true } });
    const classTeacher = data.classTeacher ?? sameClass?.classTeacher;
    if (!classTeacher) {
      return c.json({ error: "Please check the highlighted fields.", fields: { classTeacher: "This is a new class, so enter its class teacher." } }, 422);
    }
    const duplicate = await prisma.student.findFirst({
      where: { firstName: { equals: data.firstName, mode: "insensitive" }, lastName: { equals: data.lastName, mode: "insensitive" }, className: data.className },
    });
    if (duplicate) {
      return c.json({ error: "Please check the highlighted fields.", fields: { lastName: `${duplicate.firstName} ${duplicate.lastName} is already in ${data.className}.` } }, 409);
    }
    const student = await prisma.student.create({
      data: {
        admissionNo: await nextAdmissionNo(year),
        firstName: data.firstName,
        lastName: data.lastName,
        form: FORM_OF_CLASS(data.className),
        className: data.className,
        classTeacher,
        enrolledYear: year,
      },
    });
    clearStatsCache();
    return c.json({ student: { id: student.id, admissionNo: student.admissionNo }, message: `${student.firstName} ${student.lastName} added as ${student.admissionNo}.` }, 201);
  })

  .patch("/students/:id", validate("json", studentSchema.partial()), async (c) => {
    const id = c.req.param("id");
    const data = c.req.valid("json");
    const existing = await prisma.student.findUnique({ where: { id } });
    if (!existing) return c.json({ error: "Student not found." }, 404);
    // Moving class without naming a teacher takes on the new class's teacher.
    let classTeacher = data.classTeacher;
    if (data.className && data.className !== existing.className && !classTeacher) {
      const peer = await prisma.student.findFirst({ where: { className: data.className, NOT: { id } }, select: { classTeacher: true } });
      classTeacher = peer?.classTeacher;
    }
    const student = await prisma.student.update({
      where: { id },
      data: {
        ...(data.firstName ? { firstName: data.firstName } : {}),
        ...(data.lastName ? { lastName: data.lastName } : {}),
        ...(data.className ? { className: data.className, form: FORM_OF_CLASS(data.className) } : {}),
        ...(classTeacher ? { classTeacher } : {}),
      },
    });
    clearStatsCache();
    return c.json({ ok: true, message: `Saved changes to ${student.firstName} ${student.lastName}.` });
  })

  // ---------------------------------------------------------------- messages
  .get(
    "/messages",
    validate(
      "query",
      z.object({
        status: z.enum(["inbox", "NEW", "READ", "REPLIED", "ARCHIVED", "all"]).default("inbox"),
        page: z.coerce.number().int().min(1).default(1),
      }),
    ),
    async (c) => {
      const { status, page } = c.req.valid("query");
      const where =
        status === "all" ? {} : status === "inbox" ? { status: { in: ["NEW", "READ", "REPLIED"] as ("NEW" | "READ" | "REPLIED")[] } } : { status };
      const pageSize = 20;
      const [total, messages, counts] = await Promise.all([
        prisma.contactMessage.count({ where }),
        prisma.contactMessage.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * pageSize, take: pageSize }),
        prisma.contactMessage.groupBy({ by: ["status"], _count: { _all: true } }),
      ]);
      const count = Object.fromEntries(counts.map((x) => [x.status, x._count._all]));
      return c.json({
        messages,
        total,
        page,
        pages: Math.max(1, Math.ceil(total / pageSize)),
        counts: { NEW: count.NEW ?? 0, READ: count.READ ?? 0, REPLIED: count.REPLIED ?? 0, ARCHIVED: count.ARCHIVED ?? 0 },
      });
    },
  )

  .patch("/messages/:id", validate("json", z.object({ status: z.enum(["NEW", "READ", "REPLIED", "ARCHIVED"]) })), async (c) => {
    const { status } = c.req.valid("json");
    const msg = await prisma.contactMessage.findUnique({ where: { id: c.req.param("id") } });
    if (!msg) return c.json({ error: "Message not found." }, 404);
    await prisma.contactMessage.update({ where: { id: msg.id }, data: { status, handledAt: status === "NEW" ? null : new Date() } });
    return c.json({ ok: true });
  })

  .get("/badges", async (c) => {
    const [newMessages, term] = await Promise.all([prisma.contactMessage.count({ where: { status: "NEW" } }), latestPublishedTerm()]);
    return c.json({ newMessages, term: term ? { id: term.id, label: `Term ${term.number}, ${term.year}` } : null });
  });

