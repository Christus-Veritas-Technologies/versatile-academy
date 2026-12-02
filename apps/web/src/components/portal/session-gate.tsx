"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import * as React from "react";
import { useSession } from "@/hooks/use-session";
import type { SessionUser } from "@/lib/api";

/** Client-side guard: the API owns the session cookie, so we ask it who's logged in. */
export function SessionGate({
  children,
  staffOnly,
}: {
  children: (user: SessionUser) => React.ReactNode;
  staffOnly?: boolean;
}) {
  const router = useRouter();
  const { data: user, isLoading, isError } = useSession();

  React.useEffect(() => {
    if (isLoading) return;
    if (isError || !user) router.replace("/portal/login");
    else if (staffOnly && !user.isStaff) router.replace("/portal/results");
  }, [isLoading, isError, user, staffOnly, router]);

  if (!user || (staffOnly && !user.isStaff)) {
    return (
      <div className="grid min-h-dvh place-items-center bg-cream">
        <motion.div
          className="size-12 rounded-full border-4 border-sand-soft border-t-navy"
          animate={{ rotate: 360 }}
          transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
        />
      </div>
    );
  }
  return <>{children(user)}</>;
}
