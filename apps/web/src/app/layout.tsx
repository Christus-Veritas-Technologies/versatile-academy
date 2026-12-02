import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Hanken_Grotesk, Instrument_Serif } from "next/font/google";
import { Providers } from "@/components/providers";
import { SITE } from "@/lib/site";
import "./globals.css";

const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"], weight: ["500", "600", "700", "800"] });
const hanken = Hanken_Grotesk({ variable: "--font-hanken", subsets: ["latin"], weight: ["400", "500", "600", "700"] });
const instrument = Instrument_Serif({ variable: "--font-instrument", subsets: ["latin"], weight: "400", style: ["normal", "italic"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "Versatile Academy · VA for Varsity", template: "%s · Versatile Academy" },
  description:
    "A secondary school in Palmerston, Mutare, taking students from Form 1 to Upper Sixth and on to university. ZIMSSEC O & A Level, with an online results portal.",
  openGraph: {
    title: "Versatile Academy · VA for Varsity",
    description: "The key to varsity starts here. Form 1 to Upper Sixth in Palmerston, Mutare.",
    images: ["/images/hero-class.jpg"],
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#17204A" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-ZW" data-scroll-behavior="smooth" className={`${bricolage.variable} ${hanken.variable} ${instrument.variable} antialiased`}>
      <body className="min-h-dvh">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
