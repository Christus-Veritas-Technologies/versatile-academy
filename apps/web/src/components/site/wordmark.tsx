"use client";

import { motion } from "framer-motion";
import { EASE } from "@/components/motion";

/** The giant school wordmark that rises out of the bottom edge of the footer. */
export function WordmarkReveal() {
  return (
    <div aria-hidden className="pointer-events-none relative h-[min(10vw,116px)] select-none overflow-hidden">
      <motion.div
        initial={{ y: "60%" }}
        whileInView={{ y: "0%" }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 1.4, ease: EASE }}
        className="text-center font-display text-[min(15vw,172px)] font-extrabold leading-[0.78] tracking-[-0.06em] text-[#eaeff8]"
      >
        First Class
      </motion.div>
    </div>
  );
}
