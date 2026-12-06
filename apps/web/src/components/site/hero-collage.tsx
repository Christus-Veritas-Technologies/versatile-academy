"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import * as React from "react";
import { EASE } from "@/components/motion";
import { SITE } from "@/lib/site";
import { Photo } from "./photo";

export function HeroCollage() {
  const ref = React.useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const yTall = useTransform(scrollYProgress, [0, 1], [0, 60]);
  const yShort = useTransform(scrollYProgress, [0, 1], [0, -40]);

  const tile = (delay: number) => ({
    initial: { opacity: 0, scale: 0.92, y: 30 },
    animate: { opacity: 1, scale: 1, y: 0 },
    transition: { duration: 1, ease: EASE, delay },
  });

  return (
    <div ref={ref} className="relative grid h-[460px] grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] grid-rows-2 gap-3 sm:h-[600px] sm:gap-4 lg:h-[640px] lg:grid-cols-[330px_minmax(0,1fr)]">
      <motion.div {...tile(0.2)} style={{ y: yTall }} className="row-span-2">
        <Photo src="/images/hero-class.jpg" alt={`Students in class at ${SITE.name}`} priority className="size-full" sizes="(max-width: 1024px) 55vw, 330px" />
      </motion.div>
      <motion.div {...tile(0.35)} style={{ y: yShort }}>
        <Photo src="/images/hero-lab.jpg" alt="The science laboratory" priority className="size-full" sizes="(max-width: 1024px) 45vw, 260px" />
      </motion.div>
      <motion.div
        {...tile(0.5)}
        style={{ y: yShort }}
        className="group flex flex-col justify-between overflow-hidden rounded-[32px] bg-sand p-5 text-white sm:p-[30px]"
      >
        <span className="text-[11px] font-bold tracking-[0.14em] uppercase sm:text-xs">Our motto</span>
        <div className="font-display text-[30px] font-bold leading-[0.98] tracking-[-0.035em] sm:text-[44px]">
          {SITE.mottoLines[0]}
          <br />
          <span className="font-serif text-[1.12em] font-normal italic transition-colors duration-500 group-hover:text-navy-deep">{SITE.mottoLines[1]}</span>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: -40, y: 20 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.9 }}
        className="absolute -bottom-10 left-3 w-[min(300px,calc(100%-1.5rem))] sm:bottom-[52px] lg:-left-[60px]"
      >
        <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}>
          <Link
            href="/portal/login"
            className="flex items-center gap-3.5 rounded-[22px] bg-white p-3.5 shadow-float transition-transform hover:scale-[1.02] sm:p-4"
          >
            <div className="grid size-[52px] shrink-0 place-items-center rounded-2xl bg-navy font-display text-[22px] font-extrabold text-sand">A</div>
            <div>
              <div className="text-[11px] font-bold tracking-[0.12em] text-clay uppercase">Results portal</div>
              <div className="mt-0.5 font-bold">Term 3 results are out</div>
              <div className="text-sm text-muted-ink">Log in to view and download</div>
            </div>
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
}
