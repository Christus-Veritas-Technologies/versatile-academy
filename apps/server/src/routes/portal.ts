import { Hono } from "hono";
import { z } from "zod";
import { BRAND } from "../brand";
import { prisma } from "../db";
import { type AppEnv, requireAuth, STAFF_ROLES } from "../lib/auth";
import { formLabel, GRADE_KEY, gradeFor, PASS_MARK, round1 } from "../lib/grades";
import { latestPublishedTerm, mean, previousTerm, rank, termData } from "../lib/stats";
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
  );
