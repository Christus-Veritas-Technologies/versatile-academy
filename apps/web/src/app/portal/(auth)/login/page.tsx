import type { Metadata } from "next";
import { LoginView } from "@/components/portal/login-view";

export const metadata: Metadata = { title: "Log in · Results portal" };

export default function LoginPage() {
  return <LoginView />;
}
