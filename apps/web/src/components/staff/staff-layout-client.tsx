"use client";

import { StaffShell } from "./staff-shell";
import { StaffUserContext } from "./staff-user";

export function StaffLayoutClient({ children }: { children: React.ReactNode }) {
  return <StaffShell>{(user) => <StaffUserContext.Provider value={user}>{children}</StaffUserContext.Provider>}</StaffShell>;
}
