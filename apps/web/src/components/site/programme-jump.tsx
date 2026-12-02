"use client";

import { motion } from "framer-motion";
import * as React from "react";

const items = [
  { id: "junior", label: "Forms 1 – 2" },
  { id: "olevel", label: "O Level" },
  { id: "alevel", label: "A Level" },
];

/** Pill switcher in the Academics hero; tracks which programme is on screen. */
export function ProgrammeJump() {
  const [active, setActive] = React.useState("junior");

  React.useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    for (const i of items) {
      const el = document.getElementById(i.id);
      if (el) obs.observe(el);
    }
    return () => obs.disconnect();
  }, []);

  return (
    <div className="mt-6 flex flex-wrap gap-2">
      {items.map((i) => (
        <a
          key={i.id}
          href={`#${i.id}`}
          onClick={() => setActive(i.id)}
          className="relative rounded-full border border-line-strong bg-white px-4 py-2 text-sm font-semibold"
        >
          {active === i.id && (
            <motion.span layoutId="prog-jump" className="absolute inset-0 rounded-full bg-navy" transition={{ type: "spring", stiffness: 400, damping: 34 }} />
          )}
          <span className={`relative transition-colors ${active === i.id ? "text-white" : "text-navy"}`}>{i.label}</span>
        </a>
      ))}
    </div>
  );
}
