"use client";

import { motion } from "framer-motion";
import { EASE } from "@/components/motion";

export function StaffPageHeader({
  kicker,
  title,
  accent,
  subtitle,
  actions,
}: {
  kicker?: string;
  title: string;
  accent?: string;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: EASE }}
      className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
    >
      <div>
        {kicker && <div className="text-[15px] text-muted-ink">{kicker}</div>}
        <h1 className="mt-1 font-display text-[38px] font-bold leading-none tracking-[-0.045em] sm:text-[48px]">
          {title} {accent && <span className="accent-serif text-clay">{accent}</span>}
        </h1>
        {subtitle && <p className="mt-3 max-w-2xl text-[15px] text-muted-ink">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </motion.div>
  );
}
