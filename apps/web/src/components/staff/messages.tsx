"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { Archive, Check, Inbox, Mail, MailOpen, Phone, Reply, Undo2 } from "lucide-react";
import * as React from "react";
import { toast } from "sonner";
import { EASE } from "@/components/motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";
import { StaffPageHeader } from "./page-header";

type Status = "NEW" | "READ" | "REPLIED" | "ARCHIVED";
type Message = { id: string; status: Status; firstName: string; lastName: string; email: string; phone: string | null; topic: string; message: string; wantsProspectus: boolean; createdAt: string; handledAt: string | null };
type Resp = { messages: Message[]; total: number; counts: Record<Status, number> };

const FILTERS = [
  { v: "inbox", l: "Inbox" },
  { v: "NEW", l: "Unread" },
  { v: "REPLIED", l: "Replied" },
  { v: "ARCHIVED", l: "Archived" },
] as const;

const when = (d: string) => {
  const diff = (Date.now() - new Date(d).getTime()) / 60000;
  if (diff < 60) return `${Math.max(1, Math.round(diff))} min ago`;
  if (diff < 60 * 24) return `${Math.round(diff / 60)} h ago`;
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
};

const statusBadge: Record<Status, { l: string; v: "clay" | "sand" | "mint" | "outline" }> = {
  NEW: { l: "New", v: "clay" },
  READ: { l: "Read", v: "sand" },
  REPLIED: { l: "Replied", v: "mint" },
  ARCHIVED: { l: "Archived", v: "outline" },
};

export function MessagesInbox() {
  const qc = useQueryClient();
  const [filter, setFilter] = React.useState<(typeof FILTERS)[number]["v"]>("inbox");
  const [openId, setOpenId] = React.useState<string | null>(null);
  const q = useQuery({ queryKey: ["staff-messages", filter], queryFn: () => api<Resp>(`/staff/messages?status=${filter}`), placeholderData: keepPreviousData });
  const update = useMutation({
    mutationFn: ({ id, status }: { id: string; status: Status }) => api(`/staff/messages/${id}`, { method: "PATCH", json: { status } }),
    onSuccess: (_r, v) => {
      qc.invalidateQueries({ queryKey: ["staff-messages"] });
      qc.invalidateQueries({ queryKey: ["staff-badges"] });
      if (v.status === "ARCHIVED") toast.success("Archived", { action: { label: "Undo", onClick: () => update.mutate({ id: v.id, status: "READ" }) } });
      if (v.status === "REPLIED") toast.success("Marked as replied");
    },
    onError: (e) => toast.error("Couldn't update the message", { description: (e as Error).message }),
  });
  const messages = q.data?.messages ?? [];
  const open = messages.find((m) => m.id === openId) ?? null;

  function select(m: Message) {
    setOpenId(m.id);
    if (m.status === "NEW") update.mutate({ id: m.id, status: "READ" });
  }

  const replyHref = (m: Message) =>
    `mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.topic} · ${SITE.name}`)}&body=${encodeURIComponent(`Dear ${m.firstName},\n\nThank you for contacting ${SITE.name}.\n\n\n\nKind regards,\n${SITE.name}`)}`;

  return (
    <div>
      <StaffPageHeader title="Messages" accent="inbox" subtitle="Everything sent through the website contact form. Opening a message marks it read; reply by email, then mark it replied or archive it." />
      <div className="mt-6 flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const n = f.v === "inbox" ? (q.data ? q.data.counts.NEW + q.data.counts.READ + q.data.counts.REPLIED : null) : q.data?.counts[f.v as Status];
          return (
            <button
              key={f.v}
              type="button"
              onClick={() => {
                setFilter(f.v);
                setOpenId(null);
              }}
              className={cn("relative rounded-full border px-4 py-2 text-sm font-semibold transition", filter === f.v ? "border-navy text-white" : "border-line-strong bg-white hover:border-navy/40")}
            >
              {filter === f.v && <motion.span layoutId="msg-filter" className="absolute inset-0 rounded-full bg-navy" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
              <span className="relative">
                {f.l}
                {n != null && <span className={cn("ml-1.5", filter === f.v ? "text-white/70" : "text-subtle")}>{n}</span>}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.2fr)]">
        <div className="rounded-[28px] border border-line bg-white p-2">
          {!q.data ? (
            <Skeleton className="h-96" />
          ) : messages.length === 0 ? (
            <div className="grid place-items-center p-12 text-center text-muted-ink">
              <Inbox className="size-10 text-line-strong" />
              <p className="mt-3">Nothing here. Messages from the contact page will land in this inbox.</p>
            </div>
          ) : (
            <ul>
              {messages.map((m) => (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => select(m)}
                    className={cn("flex w-full gap-3 rounded-[20px] p-4 text-left transition", openId === m.id ? "bg-sand-soft" : "hover:bg-cream")}
                  >
                    <span className={cn("mt-1.5 size-2.5 shrink-0 rounded-full", m.status === "NEW" ? "bg-sand" : "bg-transparent")} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className={cn("truncate", m.status === "NEW" ? "font-bold" : "font-semibold")}>
                          {m.firstName} {m.lastName}
                        </span>
                        <span className="shrink-0 text-xs text-subtle">{when(m.createdAt)}</span>
                      </span>
                      <span className="mt-0.5 flex items-center gap-2">
                        <Badge variant={statusBadge[m.status].v} className="py-0.5 text-[10px]">
                          {m.topic}
                        </Badge>
                      </span>
                      <span className="mt-1.5 line-clamp-2 block text-sm text-muted-ink">{m.message}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="lg:sticky lg:top-6 lg:self-start">
          <AnimatePresence mode="wait">
            {open ? (
              <motion.div
                key={open.id}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                transition={{ ease: EASE, duration: 0.35 }}
                className="rounded-[28px] border border-line bg-white p-6 sm:p-8"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={statusBadge[open.status].v}>{statusBadge[open.status].l}</Badge>
                  <Badge variant="sand">{open.topic}</Badge>
                  {open.wantsProspectus && <Badge variant="outline">Wants the prospectus</Badge>}
                </div>
                <h2 className="mt-4 font-display text-2xl font-bold tracking-tight">
                  {open.firstName} {open.lastName}
                </h2>
                <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-ink">
                  <a href={`mailto:${open.email}`} className="flex items-center gap-1.5 hover:text-clay">
                    <Mail className="size-4" /> {open.email}
                  </a>
                  {open.phone && (
                    <a href={`tel:${open.phone}`} className="flex items-center gap-1.5 hover:text-clay">
                      <Phone className="size-4" /> {open.phone}
                    </a>
                  )}
                  <span>{new Date(open.createdAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</span>
                </div>
                <p className="mt-6 rounded-[20px] bg-cream p-5 text-[15px] leading-relaxed whitespace-pre-line">{open.message}</p>
                <div className="mt-6 flex flex-wrap gap-2">
                  <Button asChild>
                    <a href={replyHref(open)} onClick={() => open.status !== "REPLIED" && update.mutate({ id: open.id, status: "REPLIED" })}>
                      <Reply /> Reply by email
                    </a>
                  </Button>
                  {open.status !== "REPLIED" && (
                    <Button variant="outline" onClick={() => update.mutate({ id: open.id, status: "REPLIED" })}>
                      <Check /> Mark replied
                    </Button>
                  )}
                  {open.status === "ARCHIVED" ? (
                    <Button variant="outline" onClick={() => update.mutate({ id: open.id, status: "READ" })}>
                      <Undo2 /> Move to inbox
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      onClick={() => {
                        update.mutate({ id: open.id, status: "ARCHIVED" });
                        setOpenId(null);
                      }}
                    >
                      <Archive /> Archive
                    </Button>
                  )}
                  {open.status !== "NEW" && open.status !== "ARCHIVED" && (
                    <Button variant="ghost" onClick={() => update.mutate({ id: open.id, status: "NEW" })}>
                      <MailOpen /> Mark unread
                    </Button>
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="hidden h-80 place-items-center rounded-[28px] border border-dashed border-line-strong text-center text-muted-ink lg:grid">
                <div>
                  <Mail className="mx-auto size-10 text-line-strong" />
                  <p className="mt-3">Choose a message to read it.</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
