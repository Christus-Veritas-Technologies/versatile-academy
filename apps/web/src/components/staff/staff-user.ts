"use client";

import * as React from "react";
import type { SessionUser } from "@/lib/api";

export const StaffUserContext = React.createContext<SessionUser | null>(null);
export const useStaffUser = () => React.useContext(StaffUserContext)!;
