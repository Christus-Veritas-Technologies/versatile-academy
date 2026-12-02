import type { Metadata } from "next";
import { SignupView } from "@/components/portal/signup-view";

export const metadata: Metadata = { title: "Create your account · Results portal" };

export default function SignupPage() {
  return <SignupView />;
}
