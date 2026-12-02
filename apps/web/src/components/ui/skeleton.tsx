import { cn } from "@/lib/utils";

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="skeleton" className={cn("animate-pulse rounded-xl bg-[#ece5d8]", className)} {...props} />;
}

export { Skeleton };
