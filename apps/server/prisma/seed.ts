/**
 * Seeds the root user (always) and the demo school data (only when the DB is empty).
 * Safe to run on every container start.
 */
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

const ROOT_EMAIL = (process.env.ROOT_EMAIL ?? "admin@firstclassacademy.co.zw").toLowerCase();
const ROOT_PASSWORD = process.env.ROOT_PASSWORD ?? "FirstClass2026";
const ROOT_NAME = process.env.ROOT_NAME ?? "Mr. Stephen Mutsongodza";
const DEMO_PASSWORD = process.env.DEMO_PASSWORD ?? "FirstClass2026";
const DEMO_PARENT_EMAIL = (process.env.DEMO_PARENT_EMAIL ?? "parent@firstclassacademy.co.zw").toLowerCase();
/** Demo logins from earlier versions of the demo, migrated to the First Class Academy ones on start-up. */
const LEGACY_PARENT_EMAILS = ["tendai.mlambo@example.com"];
const LEGACY_DEMO_PASSWORDS = ["Nyasha2026"];

const hash = (pw: string) => Bun.password.hash(pw, { algorithm: "argon2id" });

// ---------- deterministic randomness ----------
let seed = 20260901;
function rand() {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const gauss = (mu = 0, sd = 1) => {
  const u = 1 - rand();
  const v = rand();
  return mu + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};
const pick = <T>(xs: readonly T[]) => xs[Math.floor(rand() * xs.length)]!;
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

// ---------- reference data ----------
const FIRST = [
  "Tendai", "Tatenda", "Rufaro", "Kudzai", "Chiedza", "Tinotenda", "Farai", "Nyasha", "Rutendo", "Tafadzwa",
  "Tanaka", "Ropafadzo", "Takudzwa", "Anesu", "Tawanda", "Simba", "Munashe", "Kundai", "Blessing", "Kudakwashe",
  "Ruvimbo", "Tafara", "Tinashe", "Vimbai", "Shingai", "Panashe", "Ashley", "Ngonidzashe", "Mufaro", "Rumbidzai",
  "Thandeka", "Sipho", "Nokuthula", "Bongani", "Lindiwe", "Themba", "Sibusiso", "Zanele", "Mandla", "Nomvula",
  "Tadiwa", "Makanaka", "Kupakwashe", "Danai", "Chipo", "Fadzai", "Tapiwa", "Kudzanai", "Nyarai", "Tonderai",
  "Ruramai", "Natasha", "Michelle", "Brian", "Takunda", "Tinevimbo", "Mazvita", "Paida", "Ruvarashe", "Mukudzei",
];
const LAST = [
  "Moyo", "Ncube", "Dube", "Sibanda", "Mlambo", "Chikwanha", "Mhlanga", "Mutasa", "Chidziva", "Maruta",
  "Gumbo", "Mupfumira", "Banda", "Shumba", "Chirwa", "Gwenzi", "Nyoni", "Sithole", "Mavhunga", "Hove",
  "Maposa", "Chikore", "Zhou", "Marimo", "Mapfumo", "Chiwenga", "Makoni", "Mutendi", "Nyathi", "Ndlovu",
  "Mpofu", "Tshuma", "Chigumba", "Madziva", "Muchena", "Mutasa", "Zvobgo", "Chinyani", "Gondo", "Kambarami",
  "Munyaradzi", "Chimbetu", "Machingura", "Mudzingwa", "Mushonga", "Nhema", "Rusike", "Tagwireyi", "Zinyemba",
];

const SUBJECT_TEACHERS: Record<string, string> = {
  "English Language": "T.N.", Mathematics: "B.M.", Physics: "S.D.", Chemistry: "S.D.", Biology: "P.Z.",
  Shona: "F.M.", "Heritage Studies": "T.C.", Accounting: "G.K.", Geography: "R.G.", "Computer Science": "B.M.",
  Agriculture: "P.Z.", "Combined Science": "S.D.", History: "T.C.", "Business Studies": "G.K.", Economics: "G.K.",
  "Literature in English": "T.N.",
};

const JUNIOR = ["English Language", "Mathematics", "Combined Science", "Heritage Studies", "Geography", "History", "Shona", "Computer Science", "Agriculture"];
const OLEVEL = ["English Language", "Mathematics", "Physics", "Chemistry", "Biology", "Shona", "Heritage Studies", "Accounting", "Geography", "Computer Science", "Agriculture"];
const ALEVEL_COMBOS = [
  ["Mathematics", "Physics", "Chemistry"],
  ["Biology", "Chemistry", "Geography"],
  ["Accounting", "Business Studies", "Economics"],
  ["History", "Literature in English", "Geography"],
  ["Mathematics", "Physics", "Computer Science"],
];
/** Some subjects are simply harder than others; this gives realistic class and subject averages. */
const SUBJECT_BIAS: Record<string, number> = {
  Shona: 6, "Heritage Studies": 4, "Computer Science": 3, History: 2, "English Language": 1, Agriculture: 1,
  Chemistry: 0, Physics: -1, Biology: -1, "Combined Science": -2, Mathematics: -5, Accounting: -6, Geography: -8,
  Economics: -3, "Business Studies": 1, "Literature in English": 2,
};

const O_SUBJECTS = [...new Set([...OLEVEL, ...JUNIOR])];
const A_SUBJECTS = [...new Set(ALEVEL_COMBOS.flat())];

const FORMS: { form: number; mean: number; enrolled: number; classes: { name: string; teacher: string; size: number }[] }[] = [
  { form: 1, mean: 66.1, enrolled: 2026, classes: [
    { name: "1A", teacher: "Mr. Tonderai Chigumba", size: 31 }, { name: "1B", teacher: "Mrs. Vimbai Makoni", size: 31 },
    { name: "1C", teacher: "Ms. Paida Nhema", size: 31 }, { name: "1D", teacher: "Mr. Farai Rusike", size: 31 } ] },
  { form: 2, mean: 64.8, enrolled: 2025, classes: [
    { name: "2A", teacher: "Mrs. Chipo Gondo", size: 30 }, { name: "2B", teacher: "Mr. Themba Nyathi", size: 30 },
    { name: "2C", teacher: "Mrs. Lindiwe Tshuma", size: 29 }, { name: "2D", teacher: "Mr. Sipho Ndlovu", size: 29 } ] },
  { form: 3, mean: 67.5, enrolled: 2024, classes: [
    { name: "3A", teacher: "Mr. Brian Muchena", size: 38 }, { name: "3B", teacher: "Mrs. Rutendo Gumbo", size: 38 },
    { name: "3C", teacher: "Mrs. Danai Mutendi", size: 38 } ] },
  { form: 4, mean: 70.2, enrolled: 2023, classes: [
    { name: "4A", teacher: "Mr. Tapiwa Mapfumo", size: 37 }, { name: "4B", teacher: "Mrs. Fadzai Zinyemba", size: 37 },
    { name: "4C", teacher: "Mr. Mukudzei Madziva", size: 36 } ] },
  { form: 5, mean: 69.4, enrolled: 2026, classes: [
    { name: "L6A", teacher: "Mrs. Nokuthula Mpofu", size: 36 }, { name: "L6B", teacher: "Mr. Takunda Kambarami", size: 36 } ] },
  { form: 6, mean: 72.8, enrolled: 2025, classes: [
    { name: "U6A", teacher: "Mr. Blessing Maruta", size: 32 }, { name: "U6B", teacher: "Mrs. Mazvita Tagwireyi", size: 32 } ] },
];

/** Named students from the designs, with a target term-3 average and term-2 drift. */
const NAMED: Record<string, { first: string; last: string; className: string; target: number; drift?: number; adm?: string; attendance?: number }[]> = {
  "1": [
    { first: "Simba", last: "Nyoni", className: "1C", target: 49.5, drift: -2 },
    { first: "Kuda", last: "Mlambo", className: "1B", target: 71.2, adm: "FCA/2026/0031" },
  ],
  "2": [
    { first: "Takudzwa", last: "Shumba", className: "2A", target: 86.9 },
    { first: "Munashe", last: "Sithole", className: "2B", target: 48.9, attendance: 0.71 },
  ],
  "3": [
    { first: "Anesu", last: "Chirwa", className: "3A", target: 85.4, drift: 2.1, adm: "FCA/2024/0112" },
    { first: "Blessing", last: "Hove", className: "3B", target: 47.9, drift: -5.3, adm: "FCA/2024/0126" },
    { first: "Kudakwashe", last: "Moyo", className: "3A", target: 74.2, drift: 1.5, adm: "FCA/2024/0105" },
    { first: "Rutendo", last: "Maposa", className: "3B", target: 81.0, drift: 0.8, adm: "FCA/2024/0131" },
    { first: "Ruvimbo", last: "Chikore", className: "3C", target: 70.8, drift: -0.4, adm: "FCA/2024/0140" },
    { first: "Tafara", last: "Zhou", className: "3A", target: 78.9, drift: -1.2, adm: "FCA/2024/0098" },
    { first: "Tinashe", last: "Marimo", className: "3C", target: 63.5, drift: -2.7, adm: "FCA/2024/0119" },
  ],
  "4": [
    { first: "Ropafadzo", last: "Banda", className: "4C", target: 88.2 },
    { first: "Tawanda", last: "Gwenzi", className: "4B", target: 46.2, drift: -8.1 },
  ],
  "5": [
    { first: "Chiedza", last: "Dube", className: "L6A", target: 89.7 },
    { first: "Kundai", last: "Mavhunga", className: "L6B", target: 52.3, drift: -6.4 },
  ],
  "6": [{ first: "Tanaka", last: "Mupfumira", className: "U6A", target: 91.3 }],
};

/** Nyasha's Term 3 results exactly as they appear on the design. */
const NYASHA_T3: [string, number, number, string][] = [
  ["English Language", 24, 56, "Clear, confident writer"],
  ["Mathematics", 28, 66, "Outstanding all term"],
  ["Physics", 22, 52, "Good. Check your units"],
  ["Chemistry", 25, 56, "Thorough and careful"],
  ["Biology", 21, 49, "Revise labelled diagrams"],
  ["Shona", 26, 58, "Zvakanaka chaizvo!"],
  ["Heritage Studies", 23, 53, "Well researched project"],
  ["Accounting", 19, 46, "Work on presentation"],
  ["Geography", 18, 44, "Needs more revision"],
  ["Computer Science", 27, 59, "Excellent practicals"],
  ["Agriculture", 20, 48, "Good project work"],
];

const REMARKS: Record<string, string[]> = {
  A: ["Outstanding all term", "Excellent work", "Thorough and careful", "Clear, confident work", "Excellent practicals", "A pleasure to teach"],
  B: ["Very good effort", "Good. Keep it up", "Solid term", "Good project work", "Well researched project", "Consistent work"],
  C: ["Good, but revise more", "Needs more revision", "Work on presentation", "Can do better", "Show all your working"],
  D: ["Must revise regularly", "Needs extra lessons", "Attend support classes", "More effort needed"],
  E: ["See me about catch-up", "Needs urgent support", "Homework incomplete"],
  U: ["Needs urgent support", "See me with a parent"],
};
const gradeOf = (t: number) => (t >= 75 ? "A" : t >= 65 ? "B" : t >= 50 ? "C" : t >= 40 ? "D" : t >= 30 ? "E" : "U");

function teacherComment(first: string, avg: number) {
  if (avg >= 80) return `${first} has had an excellent term. Hard-working, focused and a real example to the class. Keep aiming high.`;
  if (avg >= 70) return `${first} has had a really good term and works steadily. A little more revision in the weaker subjects will lift the average further.`;
  if (avg >= 60) return `${first} is making steady progress. More consistent homework and revision will make a clear difference next term.`;
  if (avg >= 50) return `${first} can do better than this. Let's work together on a revision timetable and attend the afternoon study sessions.`;
  return `${first} has found this term difficult. We'd like to meet with the family to agree a support plan for next term.`;
}
function headComment(first: string, avg: number, change: number) {
  if (change >= 2) return `A pleasing report, ${first}. You've improved in almost every subject. Keep it up.`;
  if (avg >= 75) return `Well done, ${first}. Strong results across the board. Keep up this standard.`;
  if (avg >= 60) return `A fair report, ${first}. Steady work, but there is more in you. Push on next term.`;
  return `${first}, we know you can do better. Please make full use of the support on offer next term.`;
}

function splitTotal(total: number) {
  let ca = Math.round(total * 0.3 + gauss(0, 1.4));
  ca = clamp(ca, Math.max(0, total - 70), Math.min(30, total));
  return { ca, exam: total - ca };
}

async function seedRoot() {
  const existing = await prisma.user.findUnique({ where: { email: ROOT_EMAIL } });
  if (existing) {
    if (process.env.ROOT_RESET_PASSWORD === "true") {
      await prisma.user.update({ where: { id: existing.id }, data: { passwordHash: await hash(ROOT_PASSWORD) } });
      console.log(`↺ Root password reset for ${ROOT_EMAIL}`);
    } else console.log(`✓ Root user ${ROOT_EMAIL} already exists`);
    return;
  }
  await prisma.user.create({
    data: { email: ROOT_EMAIL, fullName: ROOT_NAME, title: "Director", role: "ROOT", passwordHash: await hash(ROOT_PASSWORD) },
  });
  console.log(`✓ Created root user ${ROOT_EMAIL}`);
}

async function seedDemo() {
  if ((await prisma.student.count()) > 0) {
    console.log("✓ Demo data already present, skipping");
    return;
  }
  console.log("… Seeding demo school data");

  // Subjects
  let order = 0;
  for (const name of O_SUBJECTS) await prisma.subject.create({ data: { name, level: "O_LEVEL", order: OLEVEL.indexOf(name) >= 0 ? OLEVEL.indexOf(name) : 20 + order++ } });
  for (const [i, name] of A_SUBJECTS.entries()) await prisma.subject.create({ data: { name, level: "A_LEVEL", order: i } });
  const subjects = await prisma.subject.findMany();
  const subj = (name: string, level: "O_LEVEL" | "A_LEVEL") => subjects.find((s) => s.name === name && s.level === level)!;

  // Terms
  const termDefs = [
    { number: 1, startsOn: "2026-01-13", endsOn: "2026-04-02", schoolDays: 58, publishedAt: "2026-04-10" },
    { number: 2, startsOn: "2026-05-05", endsOn: "2026-08-06", schoolDays: 62, publishedAt: "2026-08-14" },
    { number: 3, startsOn: "2026-09-08", endsOn: "2026-12-01", schoolDays: 64, publishedAt: "2026-12-01" },
  ];
  const terms = [];
  for (const t of termDefs) {
    terms.push(
      await prisma.term.create({
        data: { year: 2026, number: t.number, startsOn: new Date(t.startsOn), endsOn: new Date(t.endsOn), schoolDays: t.schoolDays, publishedAt: new Date(t.publishedAt) },
      }),
    );
  }

  const usedNames = new Set<string>();
  const usedAdm = new Set<string>(Object.values(NAMED).flat().map((n) => n.adm).filter(Boolean) as string[]);
  usedAdm.add("FCA/2024/0147");
  const seqByYear: Record<number, number> = { 2021: 40, 2022: 40, 2023: 60, 2024: 90, 2025: 20, 2026: 1 };
  const nextAdm = (year: number) => {
    let adm: string;
    do adm = `FCA/${year}/${String(seqByYear[year]++).padStart(4, "0")}`;
    while (usedAdm.has(adm));
    usedAdm.add(adm);
    return adm;
  };
  const freshName = () => {
    let f: string, l: string;
    do { f = pick(FIRST); l = pick(LAST); } while (usedNames.has(`${f} ${l}`));
    usedNames.add(`${f} ${l}`);
    return { f, l };
  };
  for (const n of Object.values(NAMED).flat()) usedNames.add(`${n.first} ${n.last}`);
  usedNames.add("Nyasha Mlambo");

  type Plan = { id?: string; first: string; last: string; form: number; className: string; teacher: string; adm: string; enrolled: number; ability: number; drift: number; attendance: number; subjects: string[]; level: "O_LEVEL" | "A_LEVEL"; fixed?: boolean };
  const plans: Plan[] = [];

  for (const f of FORMS) {
    const named = [...(NAMED[String(f.form)] ?? [])];
    for (const cls of f.classes) {
      let count = 0;
      const subjectsFor = () => (f.form <= 2 ? JUNIOR : f.form <= 4 ? OLEVEL : pick(ALEVEL_COMBOS));
      const level = f.form <= 4 ? ("O_LEVEL" as const) : ("A_LEVEL" as const);
      if (cls.name === "3B") {
        plans.push({ first: "Nyasha", last: "Mlambo", form: 3, className: "3B", teacher: cls.teacher, adm: "FCA/2024/0147", enrolled: 2024, ability: 76.4, drift: 3.8, attendance: 62 / 64, subjects: OLEVEL, level, fixed: true });
        count++;
      }
      for (const n of named.filter((n) => n.className === cls.name)) {
        plans.push({ first: n.first, last: n.last, form: f.form, className: cls.name, teacher: cls.teacher, adm: n.adm ?? nextAdm(f.enrolled), enrolled: f.enrolled, ability: n.target, drift: n.drift ?? gauss(1.2, 1.5), attendance: n.attendance ?? clamp(gauss(0.95, 0.03), 0.8, 1), subjects: subjectsFor(), level });
        count++;
      }
      while (count < cls.size) {
        const { f: first, l: last } = freshName();
        plans.push({
          first, last, form: f.form, className: cls.name, teacher: cls.teacher, adm: nextAdm(f.enrolled), enrolled: f.enrolled,
          ability: clamp(gauss(f.mean, 7.5), 40, 84), drift: gauss(1.6, 2.2), attendance: clamp(gauss(0.948, 0.035), 0.72, 1),
          subjects: subjectsFor(), level,
        });
        count++;
      }
    }
  }

  // Students
  await prisma.student.createMany({
    data: plans.map((p) => ({ admissionNo: p.adm, firstName: p.first, lastName: p.last, form: p.form, className: p.className, classTeacher: p.teacher, enrolledYear: p.enrolled })),
  });
  const ids = new Map((await prisma.student.findMany({ select: { id: true, admissionNo: true } })).map((s) => [s.admissionNo, s.id]));
  for (const p of plans) p.id = ids.get(p.adm)!;

  // Results & reports
  const results: { studentId: string; subjectId: string; termId: string; ca: number; exam: number; remark: string; initials: string }[] = [];
  const reports: { studentId: string; termId: string; daysPresent: number; classTeacherComment: string; headComment: string; issuedOn: Date }[] = [];

  for (const p of plans) {
    const offsets = Object.fromEntries(p.subjects.map((s) => [s, gauss(0, 5) + (SUBJECT_BIAS[s] ?? 0)]));
    const avgs: number[] = [];
    for (const [ti, term] of terms.entries()) {
      const target = p.ability - p.drift * (2 - ti); // term 3 hits the target
      let sum = 0;
      if (p.fixed && ti === 2) {
        for (const [name, ca, exam, remark] of NYASHA_T3) {
          results.push({ studentId: p.id!, subjectId: subj(name, "O_LEVEL").id, termId: term.id, ca, exam, remark, initials: SUBJECT_TEACHERS[name]! });
          sum += ca + exam;
        }
      } else {
        // centre the noisy subject marks on the target average
        const raw = p.subjects.map((s) => target + offsets[s]! + gauss(0, 2.5));
        const shift = target - raw.reduce((a, b) => a + b, 0) / raw.length;
        p.subjects.forEach((s, i) => {
          const total = clamp(Math.round(raw[i]! + shift), 12, 99);
          const { ca, exam } = splitTotal(total);
          results.push({ studentId: p.id!, subjectId: subj(s, p.level).id, termId: term.id, ca, exam, remark: pick(REMARKS[gradeOf(total)]!), initials: SUBJECT_TEACHERS[s] ?? "V.A." });
          sum += total;
        });
      }
      const avg = sum / p.subjects.length;
      avgs.push(avg);
      const daysPresent = p.fixed && ti === 2 ? 62 : Math.round(term.schoolDays * clamp(p.attendance + gauss(0, 0.015), 0.6, 1));
      const isNyashaT3 = p.fixed && ti === 2;
      reports.push({
        studentId: p.id!,
        termId: term.id,
        daysPresent,
        classTeacherComment: isNyashaT3
          ? "Nyasha has had a really good term. She works steadily, asks good questions and is always happy to help classmates. A little more time on Geography and the top three is well within reach."
          : teacherComment(p.first, avg),
        headComment: isNyashaT3
          ? "A pleasing report, Nyasha. You've improved in almost every subject since Term 2. Keep it up as you go into Form 4."
          : headComment(p.first, avg, ti > 0 ? avg - avgs[ti - 1]! : 0),
        issuedOn: term.publishedAt!,
      });
    }
  }

  for (let i = 0; i < results.length; i += 2000) await prisma.result.createMany({ data: results.slice(i, i + 2000) });
  await prisma.termReport.createMany({ data: reports });
  console.log(`✓ ${plans.length} students, ${results.length} results, ${reports.length} term reports`);

  // Demo parent + student accounts
  const nyasha = ids.get("FCA/2024/0147")!;
  const kuda = ids.get("FCA/2026/0031")!;
  const demoHash = await hash(DEMO_PASSWORD);
  await prisma.user.create({
    data: {
      email: DEMO_PARENT_EMAIL, phone: "+263771234567", fullName: "Tendai Mlambo", title: "Parent", role: "PARENT",
      passwordHash: demoHash, children: { connect: [{ id: nyasha }, { id: kuda }] },
    },
  });
  await prisma.user.create({
    data: { fullName: "Nyasha Mlambo", title: "Student", role: "STUDENT", passwordHash: demoHash, studentId: nyasha },
  });
  console.log(`✓ Demo parent ${DEMO_PARENT_EMAIL} and student FCA/2024/0147`);
}

/** Brings demo accounts created by older seeds in line with the current First Class Academy logins. */
async function syncDemoAccounts() {
  const parent = await prisma.user.findFirst({ where: { role: "PARENT", email: { in: LEGACY_PARENT_EMAILS } } });
  if (parent) {
    const taken = await prisma.user.findUnique({ where: { email: DEMO_PARENT_EMAIL } });
    if (!taken) {
      await prisma.user.update({ where: { id: parent.id }, data: { email: DEMO_PARENT_EMAIL, passwordHash: await hash(DEMO_PASSWORD) } });
      console.log(`↺ Demo parent login moved to ${DEMO_PARENT_EMAIL}`);
    }
  }
  const demoUsers = await prisma.user.findMany({
    where: { OR: [{ email: DEMO_PARENT_EMAIL }, { role: "STUDENT", student: { admissionNo: "FCA/2024/0147" } }] },
  });
  for (const u of demoUsers) {
    for (const old of LEGACY_DEMO_PASSWORDS) {
      if (old !== DEMO_PASSWORD && (await Bun.password.verify(old, u.passwordHash))) {
        await prisma.user.update({ where: { id: u.id }, data: { passwordHash: await hash(DEMO_PASSWORD) } });
        console.log(`↺ Demo password updated for ${u.email ?? u.fullName}`);
        break;
      }
    }
  }
}

/** A few realistic contact-form messages so the staff inbox isn't empty in the demo. */
async function seedMessages() {
  if (await prisma.contactMessage.findFirst({ where: { email: "rudo.chikowore@example.com" } })) return;
  const day = 24 * 60 * 60 * 1000;
  const now = Date.now();
  await prisma.contactMessage.createMany({
    data: [
      { firstName: "Rudo", lastName: "Chikowore", email: "rudo.chikowore@example.com", phone: "+263772118540", topic: "Admissions", wantsProspectus: true, status: "NEW", createdAt: new Date(now - 2 * 60 * 60 * 1000),
        message: "Good morning. My son has just finished Grade 7 with 8 units. Is there still space for Form 1 in January, and when is the next entrance test?" },
      { firstName: "Tafadzwa", lastName: "Mapuranga", email: "t.mapuranga@example.com", topic: "Results portal", status: "NEW", createdAt: new Date(now - 9 * 60 * 60 * 1000),
        message: "I can't see my daughter's Term 3 results on the portal. Her admission number is FCA/2025/0031. Please assist." },
      { firstName: "Memory", lastName: "Sithole", email: "memory.sithole@example.com", phone: "+263719443210", topic: "Fees & payments", status: "NEW", createdAt: new Date(now - 1 * day),
        message: "Can Term 1 fees be paid in two instalments? I would also like to know the bank details for EcoCash and ZIPIT payments." },
      { firstName: "Blessing", lastName: "Nyakudya", email: "bnyakudya@example.com", topic: "School tour", status: "READ", createdAt: new Date(now - 2 * day),
        message: "We are relocating to Mutare from Harare and would like to visit the school with our twins before applying for Lower Sixth." },
      { firstName: "Grace", lastName: "Mukwena", email: "grace.mukwena@example.com", topic: "Something else", status: "REPLIED", handledAt: new Date(now - 3 * day), createdAt: new Date(now - 4 * day),
        message: "Thank you for the excellent prize-giving day. Do you have photos from the ceremony that parents can download?" },
      { firstName: "Kudakwashe", lastName: "Gumbo", email: "kgumbo@example.com", topic: "Admissions", status: "ARCHIVED", handledAt: new Date(now - 6 * day), createdAt: new Date(now - 8 * day),
        message: "Do you offer Cambridge A Level Computer Science alongside ZIMSEC?" },
    ],
  });
  console.log("✓ Seeded demo inbox messages");
}

try {
  await seedRoot();
  await seedDemo();
  await syncDemoAccounts();
  await seedMessages();
} catch (e) {
  console.error(e);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
