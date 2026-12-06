"use client";

import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { ArrowUpRight, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { NAV, SITE } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function PortalPill({ className }: { className?: string }) {
  return (
    <Button asChild variant="outline" className={cn("h-12 gap-2.5 px-5", className)}>
      <Link href="/portal/login">
        <span className="relative flex size-2">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#3c8a58] opacity-60" />
          <span className="relative inline-flex size-2 rounded-full bg-[#2f7a4b]" />
        </span>
        Results portal
      </Link>
    </Button>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = React.useState(false);
  const [hidden, setHidden] = React.useState(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 60);
    setHidden(y > 400 && y > prev + 4);
    if (y < prev - 4) setHidden(false);
  });

  return (
    <motion.div
      className="sticky top-0 z-40 px-3 pt-3 sm:px-8 lg:px-[120px] lg:pt-6"
      animate={{ y: hidden ? -120 : 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.nav
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          "mx-auto flex h-[68px] max-w-[1200px] items-center justify-between rounded-full border border-line bg-white/95 py-2 pr-2 pl-2.5 backdrop-blur-xl transition-shadow duration-500 lg:h-[76px] lg:pr-3",
          scrolled ? "shadow-[0_20px_50px_-24px_rgb(13_43_107/0.35)]" : "shadow-soft",
        )}
      >
        <Logo size={48} className="min-w-0" />

        <ul className="hidden items-center gap-1 text-[15px] lg:flex">
          {NAV.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <li key={item.href} className="relative">
                {active && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-full bg-sand-soft"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <Link
                  href={item.href}
                  className={cn(
                    "relative block rounded-full px-[18px] py-2.5 transition-colors",
                    active ? "font-bold text-navy" : "font-medium text-ink-soft hover:text-navy",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="hidden items-center gap-2 lg:flex">
          <PortalPill />
          <Button asChild className="h-12 px-6">
            <Link href="/admissions">Apply now</Link>
          </Button>
        </div>

        <Sheet>
          <SheetTrigger asChild>
            <Button size="icon" className="size-12 lg:hidden" aria-label="Open menu">
              <Menu className="size-5" />
            </Button>
          </SheetTrigger>
          <SheetContent className="overflow-y-auto p-6 pt-7">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <SheetDescription className="sr-only">Main navigation</SheetDescription>
            <Logo size={44} />
            <nav className="mt-6 flex flex-col">
              {NAV.map((item, i) => (
                <motion.div
                  key={item.href}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.08 + i * 0.05, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                >
                  <SheetClose asChild>
                    <Link
                      href={item.href}
                      className={cn(
                        "flex items-center justify-between border-b border-line py-4 font-display text-[28px] font-bold tracking-tight",
                        isActive(pathname, item.href) ? "text-clay" : "text-navy",
                      )}
                    >
                      {item.label}
                      <ArrowUpRight className="size-5 opacity-40" />
                    </Link>
                  </SheetClose>
                </motion.div>
              ))}
            </nav>
            <div className="mt-6 grid gap-2.5">
              <SheetClose asChild>
                <Button asChild size="lg">
                  <Link href="/admissions">Apply now</Link>
                </Button>
              </SheetClose>
              <SheetClose asChild>
                <PortalPill className="h-[58px]" />
              </SheetClose>
            </div>
            <div className="mt-auto rounded-3xl bg-navy p-5 text-sm text-white/80">
              <div className="font-display text-lg font-bold text-white">Visit us</div>
              <p className="mt-1">{SITE.address}</p>
              <a href={SITE.phoneHref} className="mt-2 block font-semibold text-sand">
                {SITE.phone}
              </a>
            </div>
          </SheetContent>
        </Sheet>
      </motion.nav>
    </motion.div>
  );
}
