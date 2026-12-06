"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { EASE } from "@/components/motion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** "Coming soon · this is a demo" panel shared by the website, parent portal and staff portal. */
export function ComingSoon({
  feature,
  backHref = "/",
  backLabel = "Back to the website",
  className,
}: {
  feature?: string;
  backHref?: string;
  backLabel?: string;
  className?: string;
}) {
  const params = useSearchParams();
  const name = feature ?? params.get("f") ?? "This page";

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: EASE }}
      className={cn("relative overflow-hidden rounded-[32px] bg-navy px-6 py-16 text-center text-white sm:rounded-[40px] sm:px-12 sm:py-24", className)}
    >
      <div aria-hidden className="absolute -top-32 left-1/2 h-80 w-[560px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(230_57_70/0.35),transparent)] blur-2xl" />
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          aria-hidden
          className="absolute top-1/2 left-1/2 rounded-full border border-white/10"
          style={{ width: 260 + i * 160, height: 260 + i * 160, x: "-50%", y: "-50%" }}
          animate={{ scale: [1, 1.06, 1], opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 6, repeat: Infinity, delay: i * 0.8, ease: "easeInOut" }}
        />
      ))}
      <div className="relative">
        <motion.div
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 180, damping: 12, delay: 0.2 }}
          className="mx-auto grid size-16 place-items-center rounded-2xl bg-sand text-white"
        >
          <Sparkles className="size-7" />
        </motion.div>
        <div className="mt-8 inline-flex items-center gap-2 rounded-full border border-sand/40 bg-sand/10 px-4 py-1.5 text-xs font-bold tracking-[0.14em] text-sand uppercase">
          <span className="size-1.5 animate-pulse rounded-full bg-sand" />
          This is a demo
        </div>
        <h1 className="mx-auto mt-6 max-w-[640px] font-display text-[40px] font-bold leading-[1.02] tracking-[-0.04em] sm:text-[60px]">
          Coming <span className="accent-serif text-sand">soon.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-[520px] text-lg leading-relaxed text-[#c5d0ea]">
          <span className="font-semibold text-white">{name}</span> isn&apos;t part of this demo yet. It&apos;s planned for the full build of the First Class Academy website and
          results portal.
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button asChild variant="sand" size="lg">
            <Link href={backHref}>{backLabel}</Link>
          </Button>
          <Button asChild variant="ghostLight" size="lg">
            <Link href="/contact">Talk to the school</Link>
          </Button>
        </div>
      </div>
    </motion.section>
  );
}
