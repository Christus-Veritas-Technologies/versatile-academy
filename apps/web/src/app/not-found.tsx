import Link from "next/link";
import { Logo } from "@/components/site/logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center bg-cream px-4">
      <div className="text-center">
        <div className="flex justify-center">
          <Logo />
        </div>
        <div className="mt-10 font-display text-[120px] font-extrabold leading-none tracking-[-0.06em] text-navy sm:text-[180px]">
          4<span className="accent-serif text-clay">0</span>4
        </div>
        <p className="mx-auto mt-4 max-w-sm text-lg text-muted-ink">We couldn&apos;t find that page. It may have moved, or the link might be mistyped.</p>
        <Button asChild size="lg" className="mt-8">
          <Link href="/">Back to the homepage</Link>
        </Button>
      </div>
    </div>
  );
}
