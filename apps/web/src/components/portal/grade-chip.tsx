import { cn } from "@/lib/utils";

const tones: Record<string, string> = {
  A: "bg-navy text-white",
  B: "bg-sand text-white",
  C: "bg-sand-soft text-clay",
  D: "border border-line-strong bg-white text-navy",
  E: "border border-line-strong bg-white text-navy",
  U: "border border-clay/40 bg-white text-clay",
};

export function GradeChip({ grade, className }: { grade: string; className?: string }) {
  return <span className={cn("grid size-7 place-items-center rounded-lg text-[13px] font-bold", tones[grade], className)}>{grade}</span>;
}

export const barTone = (total: number, best: boolean) => (best ? "bg-clay" : total >= 65 ? "bg-navy" : total >= 50 ? "bg-sand" : "bg-clay/70");
