import { prisma } from "../db";
import { PASS_MARK, round1 } from "./grades";

export type StudentLite = {
  id: string;
  admissionNo: string;
  firstName: string;
  lastName: string;
  form: number;
  className: string;
  photoUrl: string | null;
};

export type StudentAgg = {
  studentId: string;
  avg: number;
  subjects: number;
  failed: number;
  below40: number;
  attendance: number | null; // percentage
};

export type TermData = {
  termId: string;
  schoolDays: number;
  results: { studentId: string; subjectId: string; total: number }[];
  perStudent: Map<string, StudentAgg>;
};

const cache = new Map<string, { at: number; data: TermData }>();
const TTL = 5 * 60_000;

export async function termData(termId: string): Promise<TermData> {
  const hit = cache.get(termId);
  if (hit && Date.now() - hit.at < TTL) return hit.data;

  const [term, rows, reports] = await Promise.all([
    prisma.term.findUniqueOrThrow({ where: { id: termId }, select: { schoolDays: true } }),
    prisma.result.findMany({ where: { termId }, select: { studentId: true, subjectId: true, ca: true, exam: true } }),
    prisma.termReport.findMany({ where: { termId }, select: { studentId: true, daysPresent: true } }),
  ]);

  const results = rows.map((r) => ({ studentId: r.studentId, subjectId: r.subjectId, total: r.ca + r.exam }));
  const att = new Map(reports.map((r) => [r.studentId, (r.daysPresent / term.schoolDays) * 100]));

  const perStudent = new Map<string, StudentAgg>();
  for (const r of results) {
    const a = perStudent.get(r.studentId) ?? {
      studentId: r.studentId,
      avg: 0,
      subjects: 0,
      failed: 0,
      below40: 0,
      attendance: att.get(r.studentId) ?? null,
    };
    a.avg += r.total;
    a.subjects++;
    if (r.total < PASS_MARK) a.failed++;
    if (r.total < 40) a.below40++;
    perStudent.set(r.studentId, a);
  }
  for (const a of perStudent.values()) a.avg = a.avg / a.subjects;

  const data = { termId, schoolDays: term.schoolDays, results, perStudent };
  cache.set(termId, { at: Date.now(), data });
  return data;
}

export function clearStatsCache() {
  cache.clear();
}

export async function previousTerm(termId: string) {
  const t = await prisma.term.findUniqueOrThrow({ where: { id: termId } });
  return prisma.term.findFirst({
    where: {
      publishedAt: { not: null },
      OR: [{ year: t.year, number: { lt: t.number } }, { year: { lt: t.year } }],
    },
    orderBy: [{ year: "desc" }, { number: "desc" }],
  });
}

export async function latestPublishedTerm() {
  return prisma.term.findFirst({
    where: { publishedAt: { not: null } },
    orderBy: [{ year: "desc" }, { number: "desc" }],
  });
}

/** Ranks a list of { id, avg } descending, ties share a position. */
export function rank<T extends { avg: number }>(items: T[]) {
  const sorted = [...items].sort((a, b) => b.avg - a.avg);
  const pos = new Map<T, number>();
  sorted.forEach((it, i) => {
    const prev = sorted[i - 1];
    pos.set(it, prev && round1(prev.avg) === round1(it.avg) ? pos.get(prev)! : i + 1);
  });
  return pos;
}

export const pct = (part: number, whole: number) => (whole === 0 ? 0 : (part / whole) * 100);
export const mean = (xs: number[]) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0);

/** Average, class position and attendance for one student in every published term (oldest first). */
export async function studentHistory(studentId: string, className: string) {
  const terms = await prisma.term.findMany({ where: { publishedAt: { not: null } }, orderBy: [{ year: "asc" }, { number: "asc" }] });
  const classmates = new Set((await prisma.student.findMany({ where: { className }, select: { id: true } })).map((s) => s.id));
  const history = [];
  for (const t of terms) {
    const data = await termData(t.id);
    const me = data.perStudent.get(studentId);
    if (!me) continue;
    const cls = [...data.perStudent.values()].filter((a) => classmates.has(a.studentId));
    history.push({
      termId: t.id,
      label: `Term ${t.number}, ${t.year}`,
      short: `T${t.number} ${t.year}`,
      average: round1(me.avg),
      classAverage: round1(mean(cls.map((a) => a.avg))),
      position: rank(cls).get(me)!,
      classSize: cls.length,
      attendance: me.attendance === null ? null : Math.round(me.attendance),
      subjects: me.subjects,
    });
  }
  return history;
}
