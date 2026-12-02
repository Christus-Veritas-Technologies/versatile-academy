import { Hono } from "hono";
import { z } from "zod";
import { prisma } from "../db";
import { type AppEnv, requireAuth, STAFF_ROLES } from "../lib/auth";
import { formLabel, formShort, PASS_MARK, round1 } from "../lib/grades";
import { latestPublishedTerm, mean, pct, previousTerm, rank, type StudentAgg, termData } from "../lib/stats";
import { validate } from "../lib/validate";

const termQuery = z.object({ termId: z.string().optional() });

async function resolveTerm(termId?: string) {
  return termId ? prisma.term.findUnique({ where: { id: termId } }) : latestPublishedTerm();
}

const ordinal = (n: number) => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return `${n}${s[(v - 20) % 10] ?? s[v] ?? s[0]}`;
};

type Status = "Top performer" | "Needs support" | "On track";

function statusFor(a: StudentAgg, prevAvg: number | null, formPos: number): Status {
  const drop = prevAvg === null ? 0 : a.avg - prevAvg;
  if (a.avg < 55 || drop <= -5 || a.below40 >= 3 || (a.attendance ?? 100) < 75) return "Needs support";
  if (formPos <= 3 || a.avg >= 85) return "Top performer";
  return "On track";
}

function reasonFor(a: StudentAgg, prevAvg: number | null) {
  const drop = prevAvg === null ? 0 : a.avg - prevAvg;
  if (drop <= -5) return `Down ${Math.abs(round1(drop))} since last term`;
  if (a.below40 >= 3) return `${a.below40} subjects below 40`;
  if ((a.attendance ?? 100) < 75) return `Attendance ${Math.round(a.attendance ?? 0)}%`;
  return `Average below 55%`;
}

export const staff = new Hono<AppEnv>()
  .use(requireAuth(STAFF_ROLES))

  .get("/overview", validate("query", termQuery), async (c) => {
    const term = await resolveTerm(c.req.valid("query").termId);
    if (!term) return c.json({ error: "No terms found." }, 404);

    const [data, prev, students, subjects, terms] = await Promise.all([
      termData(term.id),
      previousTerm(term.id),
      prisma.student.findMany({
        select: { id: true, firstName: true, lastName: true, form: true, className: true, enrolledYear: true },
      }),
      prisma.subject.findMany({ orderBy: { order: "asc" } }),
      prisma.term.findMany({ orderBy: [{ year: "desc" }, { number: "desc" }], select: { id: true, year: true, number: true, publishedAt: true } }),
    ]);
    const prevData = prev ? await termData(prev.id) : null;
    const byId = new Map(students.map((s) => [s.id, s]));
    const aggs = [...data.perStudent.values()];
    const prevAggs = prevData ? [...prevData.perStudent.values()] : [];

    const schoolAvg = mean(aggs.map((a) => a.avg));
    const prevSchoolAvg = prevAggs.length ? mean(prevAggs.map((a) => a.avg)) : null;
    const passAll = pct(aggs.filter((a) => a.failed === 0).length, aggs.length);
    const prevPassAll = prevAggs.length ? pct(prevAggs.filter((a) => a.failed === 0).length, prevAggs.length) : null;
    const attendance = mean(aggs.map((a) => a.attendance ?? 0));
    const prevAttendance = prevAggs.length ? mean(prevAggs.map((a) => a.attendance ?? 0)) : null;
    const newThisYear = students.filter((s) => s.enrolledYear === term.year).length;

    const byForm = [1, 2, 3, 4, 5, 6].map((form) => {
      const fa = aggs.filter((a) => byId.get(a.studentId)?.form === form);
      return {
        form,
        label: formShort(form),
        students: students.filter((s) => s.form === form).length,
        average: round1(mean(fa.map((a) => a.avg))),
        passRate: round1(pct(fa.filter((a) => a.failed === 0).length, fa.length)),
        attendance: round1(mean(fa.map((a) => a.attendance ?? 0))),
      };
    });

    const top = [...aggs].sort((a, b) => b.avg - a.avg).slice(0, 5).map((a) => {
      const s = byId.get(a.studentId)!;
      return {
        id: s.id,
        name: `${s.firstName} ${s.lastName}`,
        detail: s.form >= 5 ? formLabel(s.form) : `Form ${s.form} · ${s.className}`,
        average: round1(a.avg),
      };
    });

    const oLevelIds = new Set(students.filter((s) => s.form <= 4).map((s) => s.id));
    // The core subjects the head tracks across Forms 1-4, as on the dashboard design.
    const TRACKED = ["Shona", "Heritage Studies", "Computer Science", "English Language", "Combined Science", "Mathematics", "Accounting", "Geography"];
    const subjectAverages = subjects
      .filter((s) => s.level === "O_LEVEL" && TRACKED.includes(s.name))
      .map((s) => ({
        name: s.name,
        average: round1(mean(data.results.filter((r) => r.subjectId === s.id && oLevelIds.has(r.studentId)).map((r) => r.total))),
      }))
      .filter((s) => s.average > 0)
      .sort((a, b) => b.average - a.average)
      .slice(0, 8);

    const prevMap = new Map(prevAggs.map((a) => [a.studentId, a.avg]));
    const flagged = aggs
      .filter((a) => statusFor(a, prevMap.get(a.studentId) ?? null, 99) === "Needs support")
      .sort((a, b) => a.avg - b.avg);

    return c.json({
      term: { id: term.id, year: term.year, number: term.number, label: `Term ${term.number}, ${term.year}` },
      terms: terms.map((t) => ({ ...t, label: `Term ${t.number}, ${t.year}` })),
      // Mark-sheet tracking isn't modelled in the demo yet, so these numbers are illustrative.
      markSheets: { submitted: 214, expected: 226, outstandingTeachers: 5 },
      kpis: {
        schoolAverage: round1(schoolAvg),
        schoolAverageChange: prevSchoolAvg === null ? null : round1(schoolAvg - prevSchoolAvg),
        enrolled: students.length,
        newThisYear,
        passingAll: Math.round(passAll),
        passingAllChange: prevPassAll === null ? null : Math.round(passAll - prevPassAll),
        attendance: round1(attendance),
        attendanceChange: prevAttendance === null ? null : round1(attendance - prevAttendance),
        previousTermLabel: prev ? `Term ${prev.number}` : null,
      },
      byForm,
      topStudents: top,
      subjectAverages,
      needsAttention: {
        count: flagged.length,
        students: flagged.slice(0, 4).map((a) => {
          const s = byId.get(a.studentId)!;
          return {
            id: s.id,
            name: `${s.firstName} ${s.lastName}`,
            initials: `${s.firstName[0]}${s.lastName[0]}`,
            detail: s.form >= 5 ? formLabel(s.form) : `Form ${s.form} · ${s.className}`,
            average: round1(a.avg),
            reason: reasonFor(a, prevMap.get(a.studentId) ?? null),
          };
        }),
      },
    });
  })

  .get(
    "/students",
    validate(
      "query",
      z.object({
        termId: z.string().optional(),
        form: z.enum(["all", "1", "2", "3", "4", "sixth"]).default("3"),
        page: z.coerce.number().int().min(1).default(1),
        pageSize: z.coerce.number().int().min(1).max(50).default(8),
        q: z.string().trim().max(60).optional(),
      }),
    ),
    async (c) => {
      const { termId, form, page, pageSize, q } = c.req.valid("query");
      const term = await resolveTerm(termId);
      if (!term) return c.json({ error: "No terms found." }, 404);

      const forms = form === "all" ? [1, 2, 3, 4, 5, 6] : form === "sixth" ? [5, 6] : [Number(form)];
      const where = {
        form: { in: forms },
        ...(q
          ? {
              OR: [
                { firstName: { contains: q, mode: "insensitive" as const } },
                { lastName: { contains: q, mode: "insensitive" as const } },
                { admissionNo: { contains: q, mode: "insensitive" as const } },
                { className: { equals: q.toUpperCase() } },
              ],
            }
          : {}),
      };

      const [data, prev, all, total, rows] = await Promise.all([
        termData(term.id),
        previousTerm(term.id),
        prisma.student.findMany({ where: { form: { in: forms } }, select: { id: true, form: true } }),
        prisma.student.count({ where }),
        prisma.student.findMany({
          where,
          orderBy: [{ firstName: "asc" }, { lastName: "asc" }],
          skip: (page - 1) * pageSize,
          take: pageSize,
        }),
      ]);
      const prevData = prev ? await termData(prev.id) : null;

      // Position within each form.
      const formPos = new Map<string, { pos: number; size: number }>();
      for (const f of forms) {
        const inForm = all.filter((s) => s.form === f).map((s) => data.perStudent.get(s.id)).filter(Boolean) as StudentAgg[];
        const ranks = rank(inForm);
        for (const a of inForm) formPos.set(a.studentId, { pos: ranks.get(a)!, size: inForm.length });
      }

      return c.json({
        term: { id: term.id, label: `Term ${term.number}, ${term.year}` },
        total,
        formTotal: all.length,
        page,
        pageSize,
        pages: Math.max(1, Math.ceil(total / pageSize)),
        students: rows.map((s) => {
          const a = data.perStudent.get(s.id);
          const p = prevData?.perStudent.get(s.id);
          const fp = formPos.get(s.id);
          return {
            id: s.id,
            name: `${s.firstName} ${s.lastName}`,
            admissionNo: s.admissionNo,
            className: s.className,
            form: s.form,
            average: a ? round1(a.avg) : null,
            position: fp ? `${ordinal(fp.pos)}` : null,
            positionOf: fp?.size ?? null,
            attendance: a?.attendance != null ? Math.round(a.attendance) : null,
            change: a && p ? round1(a.avg - p.avg) : null,
            status: a ? statusFor(a, p?.avg ?? null, fp?.pos ?? 99) : null,
            passedAll: a ? a.failed === 0 : null,
            passMark: PASS_MARK,
          };
        }),
      });
    },
  );
