import Image from "next/image";
import { cn } from "@/lib/utils";

/** Rounded photo frame with the design's striped placeholder behind it and a slow hover zoom. */
export function Photo({
  src,
  alt,
  className,
  imgClassName,
  priority,
  sizes = "(max-width: 768px) 100vw, 50vw",
  dark,
  children,
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  sizes?: string;
  dark?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div className={cn("group/photo relative overflow-hidden rounded-[32px]", dark ? "stripes-dark" : "stripes", className)}>
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        sizes={sizes}
        className={cn("object-cover transition-transform duration-[1.2s] ease-out group-hover/photo:scale-[1.05]", imgClassName)}
      />
      {children}
    </div>
  );
}
