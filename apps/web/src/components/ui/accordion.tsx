"use client";

import { Accordion as AccordionPrimitive } from "radix-ui";
import type * as React from "react";
import { cn } from "@/lib/utils";

function Accordion(props: React.ComponentProps<typeof AccordionPrimitive.Root>) {
  return <AccordionPrimitive.Root data-slot="accordion" {...props} />;
}

function AccordionItem({ className, ...props }: React.ComponentProps<typeof AccordionPrimitive.Item>) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={cn(
        "rounded-[22px] border border-line bg-white transition-shadow duration-300 data-[state=open]:shadow-soft",
        className,
      )}
      {...props}
    />
  );
}

function AccordionTrigger({ className, children, ...props }: React.ComponentProps<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "group flex flex-1 items-center justify-between gap-4 px-5 py-5 text-left font-display text-[17px] font-bold tracking-tight text-navy outline-none sm:px-7 sm:py-6 sm:text-xl",
          className,
        )}
        {...props}
      >
        {children}
        <span
          aria-hidden
          className="relative grid size-9 shrink-0 place-items-center rounded-full border border-line-strong text-navy transition-colors duration-300 group-data-[state=open]:border-navy group-data-[state=open]:bg-navy group-data-[state=open]:text-white"
        >
          <span className="absolute h-[1.5px] w-3 bg-current" />
          <span className="absolute h-3 w-[1.5px] bg-current transition-transform duration-300 group-data-[state=open]:rotate-90 group-data-[state=open]:scale-0" />
        </span>
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

function AccordionContent({ className, children, ...props }: React.ComponentProps<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content
      data-slot="accordion-content"
      className="overflow-hidden text-[15px] leading-relaxed text-muted-ink data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down"
      {...props}
    >
      <div className={cn("px-5 pb-6 sm:px-7", className)}>{children}</div>
    </AccordionPrimitive.Content>
  );
}

export { Accordion, AccordionContent, AccordionItem, AccordionTrigger };
