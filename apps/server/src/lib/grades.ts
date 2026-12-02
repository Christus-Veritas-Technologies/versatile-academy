export type Grade = "A" | "B" | "C" | "D" | "E" | "U";

export const GRADE_KEY: { grade: Grade; label: string; min: number; max: number }[] = [
  { grade: "A", label: "Excellent", min: 75, max: 100 },
  { grade: "B", label: "Very good", min: 65, max: 74 },
  { grade: "C", label: "Good", min: 50, max: 64 },
  { grade: "D", label: "Fair", min: 40, max: 49 },
  { grade: "E", label: "Weak", min: 30, max: 39 },
  { grade: "U", label: "Ungraded", min: 0, max: 29 },
];

export function gradeFor(total: number) {
  const row = GRADE_KEY.find((g) => total >= g.min) ?? GRADE_KEY[GRADE_KEY.length - 1]!;
  return { grade: row.grade, label: row.label };
}

export const PASS_MARK = 50;

export function formLabel(form: number) {
  if (form === 5) return "Lower Sixth";
  if (form === 6) return "Upper Sixth";
  return `Form ${form}`;
}

export function formShort(form: number) {
  if (form === 5) return "Lower 6";
  if (form === 6) return "Upper 6";
  return `Form ${form}`;
}

export const round1 = (n: number) => Math.round(n * 10) / 10;
