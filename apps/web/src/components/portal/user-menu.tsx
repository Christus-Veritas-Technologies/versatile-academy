"use client";

import { Bell, LogOut, UserRound } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useLogout } from "@/hooks/use-session";
import type { SessionUser } from "@/lib/api";
import { cn } from "@/lib/utils";

export const initials = (name: string) =>
  name
    .replace(/^(Mrs?\.|Mr\.|Ms\.|Dr\.)\s+/, "")
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export function NotificationBell({ className }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => toast("Term 3 results are published", { description: "Report cards are ready to download." })}
      className={cn("relative grid size-11 place-items-center rounded-full border border-line-strong bg-white text-navy transition hover:bg-sand-soft", className)}
      aria-label="Notifications"
    >
      <Bell className="size-[18px]" />
      <span className="absolute top-2.5 right-2.5 size-2 rounded-full bg-clay ring-2 ring-white" />
    </button>
  );
}

export function UserMenu({ user, tone = "light" }: { user: SessionUser; tone?: "light" | "dark" }) {
  const logout = useLogout();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-3 rounded-full p-1 pr-2 text-left outline-none transition hover:bg-black/5 focus-visible:ring-4 focus-visible:ring-navy/10">
        <Avatar className="size-11">
          <AvatarFallback className="font-display text-sm">{initials(user.fullName)}</AvatarFallback>
        </Avatar>
        <span className="hidden sm:block">
          <span className={cn("block text-sm font-bold leading-tight", tone === "dark" ? "text-white" : "text-navy")}>{user.fullName}</span>
          <span className={cn("block text-xs", tone === "dark" ? "text-white/60" : "text-subtle")}>{user.title ?? user.role.toLowerCase()}</span>
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>
          Signed in as
          <span className="block truncate font-semibold text-navy">{user.email ?? user.fullName}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {!user.isStaff && (
          <DropdownMenuItem asChild>
            <Link href="/portal/profile">
              <UserRound /> Profile
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onSelect={logout} className="text-clay focus:text-clay">
          <LogOut /> Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
