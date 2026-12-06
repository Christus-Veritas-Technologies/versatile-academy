import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type * as React from "react";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold [&>svg]:size-3",
  {
    variants: {
      variant: {
        default: "bg-navy text-white",
        sand: "bg-sand-soft text-navy",
        sandStrong: "bg-sand text-white",
        clay: "bg-clay-soft text-clay",
        mint: "bg-mint text-mint-ink",
        outline: "border border-line-strong bg-white text-navy",
        dark: "bg-navy-deep/70 text-white",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

function Badge({
  className,
  variant,
  asChild = false,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span";
  return <Comp data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
