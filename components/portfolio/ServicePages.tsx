import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { SeoPageShell } from "@/components/SeoPageShell";
import { GlassLink } from "@/components/ui/glass-link";
import { services } from "@/data/portfolio";
import { getServiceProposal } from "@/data/service-proposals";
import { seoServicePages } from "@/data/seo-content";
import { getWorkProjectBySlug } from "@/data/work-projects";
import { ServiceBrowser } from "./ServiceBrowser";

export function ServicesPageContent() {
  const entries = seoServicePages.map(service => {
    const { slug, relatedWorkSlugs } = service;
    const overview = services.find(item => item.slug === slug);
    const proposal = getServiceProposal(slug);
    const project = relatedWorkSlugs?.length
      ? getWorkProjectBySlug(relatedWorkSlugs[0])
      : undefined;
    const title = overview?.title ?? service.navLabel;
    const href = `/services/${slug}`;

    return {
      slug,
      title,
      details: (
        <>
          <h2>{title}</h2>
          <p className="service-intro">{overview?.deliver ?? service.heroDescription}</p>
          <dl className="service-facts">
            {proposal && <>
              <div><dt>Starting at</dt><dd>{proposal.startingPriceUSD} / {proposal.startingPriceINR}</dd></div>
              <div><dt>Typical delivery</dt><dd>{service.detailCopy?.typicalTimeline ?? proposal.typicalTimeline}</dd></div>
            </>}
            <div><dt>A good fit for</dt><dd>{overview?.for ?? proposal?.idealFor}</dd></div>
            <div><dt>What to expect</dt><dd>{overview?.outcome ?? proposal?.shortPromise}</dd></div>
          </dl>
          <div className="service-actions">
            <GlassLink flat variant="primary" href={href}>
              Explore {title} <ArrowRight size={16} aria-hidden="true" />
            </GlassLink>
            <Link className="studio-text-link" href={href + "#proposal"}>Request a proposal</Link>
          </div>
          {project && (
            <Link className="service-example" href={project.href}>
              <Image src={project.image} width={160} height={90} sizes="160px" alt="" />
              <span>
                <span className="studio-label">Related work</span>
                <strong>{project.shortName} <ArrowUpRight size={16} aria-hidden="true" /></strong>
                <span>{project.impact}</span>
              </span>
            </Link>
          )}
        </>
      ),
    };
  });

  return (
    <SeoPageShell
      eyebrow="Services"
      title="Design &amp; development"
      description="Compare services for a new website, a product launch, or an existing app. See what’s included, how long it takes, and examples of my work."
      illustration="laptop"
    >
      <ServiceBrowser entries={entries} />
      <noscript>
        <nav className="grid gap-2" aria-label="All services">
          {entries.map(({ slug, title }) => (
            <Link className="studio-text-link" href={`/services/${slug}`} key={slug}>{title}</Link>
          ))}
        </nav>
      </noscript>
    </SeoPageShell>
  );
}
