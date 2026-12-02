import type * as React from "react";
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex h-[52px] w-full min-w-0 rounded-[14px] border border-line-strong bg-[#fbf9f5] px-4 text-[15px] text-ink transition-[border-color,box-shadow,background-color] duration-200 outline-none placeholder:text-[#a8a497] file:border-0 file:bg-transparent file:text-sm file:font-medium",
        "hover:border-[#d6ccb9] focus-visible:border-navy focus-visible:bg-white focus-visible:ring-4 focus-visible:ring-navy/10",
        "aria-invalid:border-clay aria-invalid:bg-clay-soft/30 aria-invalid:ring-clay/15 disabled:cursor-not-allowed disabled:opacity-60",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
