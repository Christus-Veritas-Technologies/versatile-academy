"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/site/logo";
import { cn } from "@/lib/utils";
import { SessionGate } from "./session-gate";
import { NotificationBell, UserMenu } from "./user-menu";

const TABS = [
  { href: "/portal/results", label: "Results" },
  { href: "/portal/report-cards", label: "Report cards" },
  { href: "/portal/fee-receipts", label: "Fee receipts" },
  { href: "/portal/profile", label: "Profile" },
];

export function PortalShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <SessionGate>
      {(user) => (
        <div className="min-h-dvh bg-cream">
          <header className="no-print sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur-xl">
            <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:h-20 sm:px-8 lg:px-10">
              <Logo sub="Results portal" size={44} href="/portal/results" />
              <nav className="hidden items-center gap-1 rounded-full bg-[#eaeff8] p-1 md:flex">
                {TABS.map((t) => {
                  const active = pathname.startsWith(t.href);
                  return (
                    <Link key={t.href} href={t.href} className="relative rounded-full px-5 py-2.5 text-sm font-semibold">
                      {active && <motion.span layoutId="portal-tab" className="absolute inset-0 rounded-full bg-navy" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
                      <span className={cn("relative transition-colors", active ? "text-white" : "text-ink-soft hover:text-navy")}>{t.label}</span>
                    </Link>
                  );
                })}
              </nav>
              <div className="flex items-center gap-2 sm:gap-3">
                <NotificationBell />
                <UserMenu user={user} />
              </div>
            </div>
            <nav className="no-scrollbar flex gap-1 overflow-x-auto px-4 pb-3 md:hidden">
              {TABS.map((t) => {
                const active = pathname.startsWith(t.href);
                return (
                  <Link
                    key={t.href}
                    href={t.href}
                    className={cn("shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition", active ? "bg-navy text-white" : "bg-[#eaeff8] text-ink-soft")}
                  >
                    {t.label}
                  </Link>
                );
              })}
            </nav>
          </header>
          <main className="mx-auto max-w-[1440px] px-3 py-6 sm:px-8 sm:py-8 lg:px-10">{children}</main>
        </div>
      )}
    </SessionGate>
  );
}
