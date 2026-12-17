import Image from "next/image";
import Link from "next/link";

import {
  SeoPageShell,
  seoCardClass,
  seoMutedTextClass,
} from "@/components/SeoPageShell";
import { seoServicePages } from "@/data/seo-content";
import { workProjects } from "@/data/work-projects";
import { siteConfig } from "@/lib/site";
import { absoluteUrl, breadcrumbJsonLd, createPageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return createPageMetadata({
    title: `About Arun Acharya | ${siteConfig.jobTitle}`,
    description: siteConfig.profileDescription,
    path: "/about",
    keywords: [
      "Arun Acharya",
      "Arun Acharya developer",
      "Arun Acharya portfolio",
      "software and product engineer",
      "software engineering portfolio",
      "custom software development",
    ],
  });
}

const featuredWork = workProjects.slice(0, 5);

const aboutPageJsonLd = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  "@id": `${siteConfig.url}/about#aboutpage`,
  url: `${siteConfig.url}/about`,
  name: "About Arun Acharya",
  description: siteConfig.profileDescription,
  mainEntity: { "@id": siteConfig.personId },
  mentions: featuredWork.map((project) => ({
    "@type": "CreativeWork",
    "@id": `${absoluteUrl(`/work/${project.slug}`)}#case-study`,
    name: project.seoTitle,
    url: absoluteUrl(`/work/${project.slug}`),
  })),
};

export default function AboutPage() {
  const featuredServices = seoServicePages.filter((service) =>
    ["web-apps-saas", "product-mvp-development", "api-development"].includes(
      service.slug,
    ),
  );
  const schemas = [
    aboutPageJsonLd,
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "About", path: "/about" },
    ]),
  ];

  return (
    <SeoPageShell
      eyebrow="About"
      illustration="laptop"
      title={`I’m ${siteConfig.name}`}
      description="I’m a software and product engineer based in India. I work directly with founders and teams to design and build websites, applications, and custom software."
      heroContent={<Link className="studio-text-link" href="/contact">Discuss your project →</Link>}
    >
      {schemas.map((schema, index) => (
        <script
          key={`about-schema-${index}`}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}

      <section className="profile-intro">
        <article className={seoCardClass}>
          <p className="text-sm font-bold text-brand">What I do</p>
          <h2 className="mt-3 font-grotesk text-3xl font-semibold">
            From an idea to a useful product
          </h2>
          <p className={`mt-4 text-base leading-8 ${seoMutedTextClass}`}>
            I help you decide what to build, design how people will use it,
            and write the frontend, APIs, and backend that make it work.
            The case studies below show what I built on each project
            and the decisions behind it.
          </p>
          <p className="tech-line">
            Software engineering · Product development · UI/UX design · Websites &amp; applications · APIs &amp; integrations · Custom software
          </p>
        </article>
        <article className={seoCardClass}>
          <p className="text-sm font-bold text-brand">Background and experience</p>
          <h2 className="mt-3 font-grotesk text-3xl font-semibold">
            Find me and my work
          </h2>
          <div className="profile-links">
            {[
              ["GitHub", siteConfig.github],
              ["LinkedIn", siteConfig.linkedin],
              ["Corpvance profile", siteConfig.corpvance],
              ["Twitter/X", siteConfig.x],
              ["ChainReach.ai case study", "/work/chainreach-ai"],
              ["Development services", "/services"],
              ["Blog author page", "/blog/author/arun-acharya"],
              ["Professional experience", "/experience"],
              ["SEO engineering package", "/packages/seo-engineering"],
            ].map(([label, href]) => (
              <Link
                key={label}
                href={href}
                className="studio-text-link"
              >
                {label}
              </Link>
            ))}
          </div>
        </article>
      </section>
      <section className="mt-14">
        <h2 className="font-heading text-4xl leading-tight">
          Selected projects and my role
        </h2>
        <div className="profile-work">
          {featuredWork.map((project) => (
            <Link
              key={project.slug}
              href={`/work/${project.slug}`}
              className={seoCardClass}
            >
              <Image src={project.image} alt="" width={project.imageSize.width} height={project.imageSize.height}
                sizes="(min-width: 768px) 45vw, 94vw" className="mb-5 aspect-video w-full rounded-lg object-cover" />
              <p className="text-sm font-bold text-brand">{project.role}</p>
              <h3 className="mt-3 font-grotesk text-2xl font-semibold">
                {project.name}
              </h3>
              <p className={`mt-3 text-base leading-7 ${seoMutedTextClass}`}>
                {project.description}
              </p>
            </Link>
          ))}
        </div>
      </section>
      <section className="mt-14 grid gap-8 md:grid-cols-3">
        {featuredServices.map((service) => (
          <Link
            key={service.slug}
            href={`/services/${service.slug}`}
            className={seoCardClass}
          >
            <p className="text-sm font-bold text-brand">Service</p>
            <h3 className="mt-3 font-grotesk text-2xl font-semibold">
              {service.navLabel}
            </h3>
            <p className={`mt-3 text-sm leading-7 ${seoMutedTextClass}`}>
              {service.metaDescription}
            </p>
          </Link>
        ))}
      </section>
    </SeoPageShell>
  );
}
