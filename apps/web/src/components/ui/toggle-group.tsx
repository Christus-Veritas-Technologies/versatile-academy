"use client";

import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui";
import type * as React from "react";
import { cn } from "@/lib/utils";

/** Pill "chip" group, used for the contact-topic picker and filter rows. */
function ToggleGroup({ className, ...props }: React.ComponentProps<typeof ToggleGroupPrimitive.Root>) {
  return <ToggleGroupPrimitive.Root data-slot="toggle-group" className={cn("flex flex-wrap gap-2", className)} {...props} />;
}

function ToggleGroupItem({ className, ...props }: React.ComponentProps<typeof ToggleGroupPrimitive.Item>) {
  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      className={cn(
        "inline-flex h-10 items-center rounded-full border border-line-strong bg-white px-4 text-sm font-medium text-ink transition-all duration-200 outline-none hover:border-navy/40",
        "data-[state=on]:border-navy data-[state=on]:bg-navy data-[state=on]:font-semibold data-[state=on]:text-white focus-visible:ring-4 focus-visible:ring-navy/10",
        className,
      )}
      {...props}
    />
  );
}

export { ToggleGroup, ToggleGroupItem };
