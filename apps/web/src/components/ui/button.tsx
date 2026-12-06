import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type * as React from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "group/button relative inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-[background-color,color,box-shadow,transform,border-color] duration-300 ease-out outline-none active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 focus-visible:ring-4 focus-visible:ring-sand/50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-navy text-white hover:bg-navy-deep hover:shadow-[0_14px_30px_-12px_rgb(13_43_107/0.55)]",
        sand: "bg-sand text-white hover:bg-[#cc2a37] hover:shadow-[0_14px_30px_-12px_rgb(193_18_31/0.45)]",
        outline: "border border-line-strong bg-white text-navy hover:border-navy/40 hover:bg-cream",
        ghostLight: "border border-white/25 bg-transparent text-white hover:border-white/60 hover:bg-white/5",
        ghost: "text-ink-soft hover:bg-sand-soft hover:text-navy",
        link: "rounded-none px-0 text-clay underline-offset-4 hover:underline",
        destructive: "bg-clay text-white hover:bg-[#9b0e19]",
      },
      size: {
        default: "h-12 px-6 text-[15px]",
        sm: "h-9 px-4 text-sm",
        lg: "h-[58px] px-7 text-base",
        icon: "size-10",
        "icon-sm": "size-8",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button";
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}

/** The round "→" knob that sits inside primary pill buttons in the design. */
function ButtonKnob({ className, tone = "sand" }: { className?: string; tone?: "sand" | "navy" }) {
  return (
    <span
      aria-hidden
      className={cn(
        "-mr-3.5 grid size-10 place-items-center rounded-full text-lg transition-transform duration-300 group-hover/button:translate-x-0.5 group-hover/button:-rotate-12",
        tone === "sand" ? "bg-sand text-white" : "bg-navy text-white",
        className,
      )}
    >
      →
    </span>
  );
}

export { Button, ButtonKnob, buttonVariants };
