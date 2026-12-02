import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  sub = "VA for Varsity",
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
    <Link href={href} className={cn("group flex items-center gap-3", className)} aria-label="Versatile Academy home">
      <Image
        src="/logo-256.png"
        alt="Versatile Academy crest"
        width={size}
        height={size}
        priority
        className="shrink-0 rounded-full border border-line-strong object-cover transition-transform duration-500 group-hover:rotate-[-8deg]"
        style={{ width: size, height: size }}
      />
      <span className="flex flex-col gap-1">
        <span className={cn("font-display text-[19px] font-bold leading-none tracking-[-0.02em]", tone === "light" ? "text-white" : "text-navy")}>
          Versatile Academy
        </span>
        <span className={cn("text-[10.5px] font-bold uppercase leading-none tracking-[0.16em]", tone === "light" ? "text-sand" : "text-clay")}>{sub}</span>
      </span>
    </Link>
  );
}
