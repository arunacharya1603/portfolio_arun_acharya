import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SeoPageShell } from "@/components/SeoPageShell";

export default function NotFound() {
  return (
    <>
      <title>404: This page could not be found.</title>
      <SeoPageShell eyebrow="404" illustration="roadmap" title="This page could not be found."
        description="Return to the portfolio or explore the project case studies." showFooterCta={false}>
        <nav aria-label="Page recovery" className="flex flex-wrap items-center gap-4">
          <Link href="/" className="studio-button studio-button--primary">Return home</Link>
          <Link href="/work" className="studio-text-link">Explore work <ArrowRight size={16} aria-hidden="true" /></Link>
        </nav>
      </SeoPageShell>
    </>
  );
}
