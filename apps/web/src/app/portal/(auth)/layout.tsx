import Link from "next/link";
import { Logo } from "@/components/site/logo";
import { Button } from "@/components/ui/button";

export default function PortalAuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-cream">
      <header className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-4 sm:px-8 sm:py-6 lg:px-12">
        <Logo sub="Results portal" size={46} />
        <div className="flex items-center gap-2 sm:gap-5">
          <Link href="/contact?topic=Results%20portal" className="hidden text-[15px] font-medium text-ink-soft hover:text-clay sm:inline">
            Need help?
          </Link>
          <Button asChild variant="outline" className="h-11 px-4 sm:px-5">
            <Link href="/">
              ← <span className="hidden sm:inline">Back to website</span>
              <span className="sm:hidden">Website</span>
            </Link>
          </Button>
        </div>
      </header>
      <main className="px-3 pb-12 sm:px-8 lg:px-[120px]">{children}</main>
    </div>
  );
}
