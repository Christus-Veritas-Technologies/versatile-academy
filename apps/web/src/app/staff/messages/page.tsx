import type { Metadata } from "next";
import { MessagesInbox } from "@/components/staff/messages";

export const metadata: Metadata = { title: "Messages" };

export default function Page() {
  return <MessagesInbox />;
}

// Rendered behind a client-side session check, so there is no static shell to validate.
export const instant = false;
