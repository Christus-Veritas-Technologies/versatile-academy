import { Announcement } from "@/components/site/announcement";
import { Footer } from "@/components/site/footer";
import { Navbar } from "@/components/site/navbar";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Announcement />
      <Navbar />
      <main className="overflow-x-clip">{children}</main>
      <div className="mt-24 sm:mt-[136px]">
        <Footer />
      </div>
    </>
  );
}
