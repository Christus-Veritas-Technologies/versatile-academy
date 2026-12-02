import { WordReveal, type WordPart } from "@/components/motion";
import { cn } from "@/lib/utils";

export function Eyebrow({ children, tone = "clay", className }: { children: React.ReactNode; tone?: "clay" | "sand"; className?: string }) {
  return (
    <div className={cn("eyebrow", tone === "clay" ? "text-clay" : "text-sand", className)}>
      <span className={cn("h-0.5 w-5", tone === "clay" ? "bg-clay" : "bg-sand")} />
      {children}
    </div>
  );
}

/** Eyebrow + display headline. Strings in `title` render plain; `{ em: "..." }` renders the italic serif accent. */
export function SectionHeading({
  eyebrow,
  title,
  className,
  titleClassName,
  tone = "light",
  as = "h2",
}: {
  eyebrow?: string;
  title: (string | { em: string })[];
  className?: string;
  titleClassName?: string;
  tone?: "light" | "dark";
  as?: "h1" | "h2";
}) {
  const parts: WordPart[] = title.map((t) =>
    typeof t === "string" ? t : { text: t.em, className: cn("accent-serif", tone === "dark" ? "text-sand" : "text-clay") },
  );
  return (
    <div className={className}>
      {eyebrow ? <Eyebrow tone={tone === "dark" ? "sand" : "clay"}>{eyebrow}</Eyebrow> : null}
      <WordReveal
        as={as}
        parts={parts}
        className={cn(
          "font-display font-bold tracking-[-0.04em]",
          as === "h1" ? "text-[44px] leading-[0.98] sm:text-6xl lg:text-[80px]" : "text-[36px] leading-[1.02] sm:text-5xl lg:text-[60px]",
          eyebrow && "mt-5",
          tone === "dark" ? "text-white" : "text-navy",
          titleClassName,
        )}
      />
    </div>
  );
}

export const Container = ({ className, ...props }: React.ComponentProps<"div">) => (
  <div className={cn("mx-auto w-full max-w-[1440px] px-4 sm:px-8 lg:px-[120px]", className)} {...props} />
);
