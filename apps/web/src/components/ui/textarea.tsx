import type * as React from "react";
import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex min-h-32 w-full rounded-[14px] border border-line-strong bg-[#fbf9f5] px-4 py-3.5 text-[15px] leading-relaxed text-ink outline-none transition-[border-color,box-shadow,background-color] placeholder:text-[#a8a497]",
        "hover:border-[#d6ccb9] focus-visible:border-navy focus-visible:bg-white focus-visible:ring-4 focus-visible:ring-navy/10",
        "aria-invalid:border-clay aria-invalid:ring-clay/15 disabled:cursor-not-allowed disabled:opacity-60",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
