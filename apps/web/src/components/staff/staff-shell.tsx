"use client";

import { motion } from "framer-motion";
import { BarChart3, CalendarCheck, FileText, LayoutGrid, Menu, MessageSquare, School, UserRound, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NotificationBell, UserMenu } from "@/components/portal/user-menu";
import { SessionGate } from "@/components/portal/session-gate";
import { Logo } from "@/components/site/logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import type { SessionUser } from "@/lib/api";
import { useBadges } from "@/lib/staff-api";
import { cn } from "@/lib/utils";
import { initials } from "@/components/portal/user-menu";

export const STAFF_NAV = [
  { href: "/staff", label: "Overview", icon: LayoutGrid },
  { href: "/staff/students", label: "Students", icon: Users },
  { href: "/staff/classes", label: "Classes", icon: School },
  { href: "/staff/results", label: "Mark entry", icon: BarChart3 },
  { href: "/staff/teachers", label: "Teachers", icon: UserRound },
  { href: "/staff/attendance", label: "Attendance", icon: CalendarCheck },
  { href: "/staff/report-cards", label: "Report cards", icon: FileText },
  { href: "/staff/messages", label: "Messages", icon: MessageSquare, badgeKey: "newMessages" as const },
];

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const badges = useBadges();
  return (
    <nav className="flex flex-col gap-1">
      {STAFF_NAV.map((n) => {
        const active = n.href === "/staff" ? pathname === "/staff" : pathname.startsWith(n.href);
        const Icon = n.icon;
        return (
          <Link key={n.href} href={n.href} onClick={onNavigate} className="relative flex items-center gap-3 rounded-2xl px-4 py-3 text-[15px] font-medium">
            {active && <motion.span layoutId="staff-nav" className="absolute inset-0 rounded-2xl bg-sand" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
            <Icon className={cn("relative size-[18px] transition-colors", active ? "text-white" : "text-white/50")} />
            <span className={cn("relative transition-colors", active ? "font-bold text-white" : "text-white/80 hover:text-white")}>{n.label}</span>
            {"badgeKey" in n && n.badgeKey && (badges.data?.[n.badgeKey] ?? 0) > 0 && (
              <span className="relative ml-auto rounded-full bg-clay px-2 py-0.5 text-[11px] font-bold text-white">{badges.data![n.badgeKey]}</span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

function UserCard({ user }: { user: SessionUser }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-navy-soft p-3.5">
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-sand font-display text-sm font-bold text-white">{initials(user.fullName)}</span>
      <div className="min-w-0">
        <div className="truncate text-sm font-bold text-white">{user.fullName.replace(/(\w)\w+ (\w+)$/, "$1. $2")}</div>
        <div className="text-xs text-white/60">{user.title ?? "Staff"}</div>
      </div>
    </div>
  );
}

export function StaffShell({ children }: { children: (user: SessionUser) => React.ReactNode }) {
  return (
    <SessionGate staffOnly>
      {(user) => (
        <div className="min-h-dvh bg-cream lg:grid lg:grid-cols-[264px_minmax(0,1fr)]">
          <aside className="sticky top-0 hidden h-dvh flex-col bg-navy px-4 py-6 lg:flex">
            <Logo tone="light" sub="Staff portal" size={44} href="/staff" className="px-2" />
            <div className="mt-10 flex-1">
              <NavList />
            </div>
            <UserCard user={user} />
          </aside>

          <div className="min-w-0">
            <div className="sticky top-0 z-30 flex items-center justify-between gap-3 bg-navy px-4 py-3 lg:hidden">
              <Logo tone="light" sub="Staff portal" size={40} href="/staff" />
              <div className="flex items-center gap-2">
                <NotificationBell className="border-white/20 bg-navy-soft text-white hover:bg-navy-line" />
                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="sand" size="icon" className="size-11" aria-label="Open menu">
                      <Menu className="size-5" />
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="bg-navy p-5 text-white">
                    <SheetTitle className="sr-only">Staff menu</SheetTitle>
                    <SheetDescription className="sr-only">Staff portal navigation</SheetDescription>
                    <Logo tone="light" sub="Staff portal" size={40} href="/staff" />
                    <div className="mt-8 flex-1">
                      <NavList />
                    </div>
                    <UserCard user={user} />
                    <div className="mt-2 [&_button]:w-full">
                      <UserMenu user={user} tone="dark" />
                    </div>
                  </SheetContent>
                </Sheet>
              </div>
            </div>
            <main className="mx-auto max-w-[1280px] px-3 py-5 sm:px-6 sm:py-7 lg:px-7">{children(user)}</main>
          </div>
        </div>
      )}
    </SessionGate>
  );
}
