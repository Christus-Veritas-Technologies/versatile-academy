"use client";

import {
  animate,
  type HTMLMotionProps,
  motion,
  useInView,
  useMotionValue,
  useScroll,
  useTransform,
  type Variants,
} from "framer-motion";
import * as React from "react";
import { cn } from "@/lib/utils";

export const EASE = [0.22, 1, 0.36, 1] as const;

type RevealProps = HTMLMotionProps<"div"> & {
  delay?: number;
  y?: number;
  x?: number;
  scale?: number;
  once?: boolean;
  amount?: number;
};

/** Fades + slides content in when it scrolls into view. */
export function Reveal({ delay = 0, y = 28, x = 0, scale = 1, once = true, amount = 0.2, className, children, ...rest }: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y, x, scale }}
      whileInView={{ opacity: 1, y: 0, x: 0, scale: 1 }}
      viewport={{ once, amount }}
      transition={{ duration: 0.8, ease: EASE, delay }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

const staggerParent: Variants = {
  hidden: {},
  show: (stagger: number = 0.08) => ({ transition: { staggerChildren: stagger, delayChildren: 0.05 } }),
};
export const staggerChild: Variants = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
};

export function Stagger({
  className,
  children,
  stagger = 0.08,
  amount = 0.15,
  ...rest
}: HTMLMotionProps<"div"> & { stagger?: number; amount?: number }) {
  return (
    <motion.div
      variants={staggerParent}
      custom={stagger}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ className, children, ...rest }: HTMLMotionProps<"div">) {
  return (
    <motion.div variants={staggerChild} className={className} {...rest}>
      {children}
    </motion.div>
  );
}

/** Animates a number from 0 when it scrolls into view. Keeps prefix/suffix and decimals. */
export function CountUp({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  duration = 1.6,
  className,
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
}) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const mv = useMotionValue(0);
  const [display, setDisplay] = React.useState((0).toFixed(decimals));

  React.useEffect(() => {
    if (!inView) return;
    const controls = animate(mv, value, { duration, ease: EASE, onUpdate: (v) => setDisplay(v.toFixed(decimals)) });
    return () => controls.stop();
  }, [inView, value, decimals, duration, mv]);

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {prefix}
      {display}
      {suffix}
    </span>
  );
}

/**
 * Word-by-word headline reveal. Pass segments so serif-accent words keep their styling:
 * <WordReveal parts={["The key to ", { text: "varsity", className: "accent-serif text-clay" }, " starts here."]} />
 */
export type WordPart = string | { text: string; className?: string };

export function WordReveal({
  parts,
  className,
  delay = 0,
  as = "h1",
  stagger = 0.06,
}: {
  parts: WordPart[];
  className?: string;
  delay?: number;
  as?: "h1" | "h2" | "h3" | "p" | "div";
  stagger?: number;
}) {
  const Tag = motion[as];
  const words: { word: string; className?: string; space: boolean }[] = [];
  for (const p of parts) {
    const text = typeof p === "string" ? p : p.text;
    const cls = typeof p === "string" ? undefined : p.className;
    const tokens = text.split(/(\s+)/);
    for (const t of tokens) {
      if (t === "") continue;
      if (/^\s+$/.test(t)) {
        if (words.length) words[words.length - 1]!.space = true;
        continue;
      }
      words.push({ word: t, className: cls, space: false });
    }
  }
  return (
    <Tag
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.4 }}
      transition={{ staggerChildren: stagger, delayChildren: delay }}
    >
      {words.map((w, i) => (
        <React.Fragment key={i}>
          <span className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom">
            <motion.span
              className={cn("inline-block", w.className)}
              variants={{
                hidden: { y: "105%", rotate: 4 },
                show: { y: "0%", rotate: 0, transition: { duration: 0.9, ease: EASE } },
              }}
            >
              {w.word}
            </motion.span>
          </span>
          {w.space ? " " : null}
        </React.Fragment>
      ))}
    </Tag>
  );
}

/** Gentle vertical parallax for images inside overflow-hidden frames. */
export function Parallax({ children, className, offset = 40 }: { children: React.ReactNode; className?: string; offset?: number }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);
  return (
    <div ref={ref} className={cn("relative overflow-hidden", className)}>
      <motion.div style={{ y }} className="absolute -inset-y-[60px] inset-x-0">
        {children}
      </motion.div>
    </div>
  );
}

/** Lifts a card slightly on hover. */
export function HoverLift({ className, children, ...rest }: HTMLMotionProps<"div">) {
  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export { motion };

/** Client references that server components can render directly. */
export const MotionDiv = motion.div;
export const MotionSpan = motion.span;
