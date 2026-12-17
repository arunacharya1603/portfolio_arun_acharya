import "./studio.css";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { Container } from "@/components/portfolio/Section";
import { PageCta } from "@/components/portfolio/PageCta";
import { SiteFooter } from "@/components/portfolio/SiteFooter";

export const seoCardClass = "studio-entry min-w-0";
export const seoMutedTextClass = "text-subtle";

type Illustration = "project-scope" | "laptop" | "portfolio" | "letter" | "book"
  | "roadmap" | "calculator" | "parcel" | "globe" | "phone";

type PageShellProps = {
  eyebrow: string;
  title: string;
  description: string;
  parent?: { label: string; href: string };
  illustration?: Illustration;
  heroContent?: ReactNode;
  children: ReactNode;
  showFooterCta?: boolean;
};

export function SeoPageShell({
  eyebrow,
  title,
  description,
  parent,
  illustration,
  heroContent,
  children,
  showFooterCta = true,
}: PageShellProps) {
  return (
    <div className="studio">
      <SiteHeader interior />
      <main id="main-content">
        <header className="studio-mast">
          <Container className="studio-intro">
            <nav aria-label="Breadcrumb" className="studio-crumbs">
              <Link href="/">Home</Link>
              <ChevronRight size={13} aria-hidden="true" />
              {parent && <>
                <Link href={parent.href}>{parent.label}</Link>
                <ChevronRight size={13} aria-hidden="true" />
              </>}
              <span aria-current="page">{eyebrow}</span>
            </nav>
            <h1>{title}</h1>
            <p>{description}</p>
            {heroContent && <div className="studio-hero-content">{heroContent}</div>}
            {illustration && (
              <Image
                src={`/illustrations/${illustration}.webp`}
                width={816}
                height={540}
                alt=""
                priority
                sizes="(max-width: 639px) 100px, (max-width: 899px) 200px, 320px"
                className="studio-art"
              />
            )}
          </Container>
        </header>
        <Container className="studio-body">{children}</Container>
        {showFooterCta && <PageCta interior />}
      </main>
      <SiteFooter interior />
    </div>
  );
}
