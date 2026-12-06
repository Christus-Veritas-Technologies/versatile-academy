import Image from "next/image";
import Link from "next/link";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

/** The school mark on its own (used in headers, the report card and the About page). */
export function LogoMark({ size = 50, className }: { size?: number; className?: string }) {
  return (
    <Image
      src="/logo.svg"
      alt={`${SITE.name} logo`}
      width={size}
      height={size}
      priority
      unoptimized
      className={cn("shrink-0 rounded-full", className)}
      style={{ width: size, height: size }}
    />
  );
}

export function Logo({
  sub = SITE.motto,
  className,
  size = 50,
  tone = "dark",
  href = "/",
}: {
  sub?: string;
  className?: string;
  size?: number;
  tone?: "dark" | "light";
  href?: string;
}) {
  return (
    <Link href={href} className={cn("group flex items-center gap-3", className)} aria-label={`${SITE.name} home`}>
      <LogoMark size={size} className="transition-transform duration-500 group-hover:rotate-[-8deg]" />
      <span className="flex flex-col gap-1">
        <span className={cn("font-display text-[19px] font-bold leading-none tracking-[-0.02em]", tone === "light" ? "text-white" : "text-navy")}>
          {SITE.name}
        </span>
        <span className={cn("text-[10.5px] font-bold uppercase leading-none tracking-[0.16em]", tone === "light" ? "text-sand" : "text-clay")}>{sub}</span>
      </span>
    </Link>
  );
}
