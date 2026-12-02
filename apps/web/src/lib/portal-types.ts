export type Child = {
  id: string;
  firstName: string;
  lastName: string;
  form: number;
  formLabel: string;
  className: string;
  admissionNo: string;
  photoUrl: string | null;
};

export type Term = { id: string; year: number; number: number; label: string; publishedAt: string | null };

export type ResultsResponse = {
  term: Term;
  student: {
    id: string;
    name: string;
    firstName: string;
    admissionNo: string;
    form: number;
    formLabel: string;
    className: string;
    classTeacher: string;
    classSize: number;
    photoUrl: string | null;
  };
  summary: {
    average: number;
    previousAverage: number | null;
    change: number | null;
    position: number;
    classSize: number;
    totalMarks: number;
    maxMarks: number;
    subjects: number;
    passed: number;
    bestSubject: { name: string; total: number };
    daysPresent: number | null;
    schoolDays: number;
    attendance: number | null;
  };
  results: {
    subject: string;
    ca: number;
    exam: number;
    total: number;
    grade: "A" | "B" | "C" | "D" | "E" | "U";
    remark: string;
    teacherRemark: string;
    initials: string;
    classAverage: number;
  }[];
  comments: { classTeacher: { text: string; by: string }; head: { text: string; by: string }; issuedOn: string } | null;
  gradingKey: { grade: string; label: string; min: number; max: number }[];
  nextTerm: { label: string; startsOn: string; note: string };
  reportNo: string;
};

export const ordinalSuffix = (n: number) => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return s[(v - 20) % 10] ?? s[v] ?? s[0];
};

export const fmtDate = (d: string | Date, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }) =>
  new Date(d).toLocaleDateString("en-GB", opts);
