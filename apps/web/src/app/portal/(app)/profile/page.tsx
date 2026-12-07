import type { Metadata } from "next";
import { ProfileView } from "@/components/portal/profile-view";

export const metadata: Metadata = { title: "Your profile · Results portal" };

export default function Page() {
  return <ProfileView />;
}

// Rendered behind a client-side session check, so there is no static shell to validate.
export const instant = false;
