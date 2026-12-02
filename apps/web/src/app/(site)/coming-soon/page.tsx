import type { Metadata } from "next";
import { Suspense } from "react";
import { ComingSoon } from "@/components/coming-soon";
import { Container } from "@/components/site/section-heading";

export const metadata: Metadata = { title: "Coming soon", robots: { index: false } };

export default function ComingSoonPage() {
  return (
    <Container className="pt-12 sm:pt-16">
      <Suspense>
        <ComingSoon />
      </Suspense>
    </Container>
  );
}
