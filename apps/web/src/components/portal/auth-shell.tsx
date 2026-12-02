"use client";

import { motion } from "framer-motion";
import { EASE } from "@/components/motion";
import { cn } from "@/lib/utils";

export function AuthShell({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.8, ease: EASE }}
      className={cn("mx-auto grid max-w-[1200px] gap-3 rounded-[32px] bg-white p-3 shadow-lift sm:rounded-[40px] lg:grid-cols-2", className)}
    >
      {children}
    </motion.div>
  );
}
