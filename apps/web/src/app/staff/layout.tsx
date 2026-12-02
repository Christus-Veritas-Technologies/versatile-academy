import { StaffLayoutClient } from "@/components/staff/staff-layout-client";

export const metadata = { title: { default: "Staff portal", template: "%s · Staff portal" } };

export default function StaffLayout({ children }: { children: React.ReactNode }) {
  return <StaffLayoutClient>{children}</StaffLayoutClient>;
}
