import { experience, processSteps } from "../data/portfolio";
import { seoFaqs } from "../data/seo";
import { seoBlogPosts, seoServicePages } from "../data/seo-content";
import { serviceProposals } from "../data/service-proposals";
import { workProjects } from "../data/work-projects";
import { siteConfig } from "../lib/site";

// Only build the public fields displayed by the flight and its detail panels.
const { email, github, linkedin, bookingUrl, description } = siteConfig;
export const catalog = {
  site: { email, github, linkedin, bookingUrl, description },
  projects: workProjects.map((p) => ({
    slug: p.slug,
    title: p.shortName,
    status: p.status,
    role: p.role,
    contributionSummary: p.contributionSummary,
    stack: p.stack,
    image: `/world/projects/${p.slug}.webp`,
    href: p.href,
    services: p.relatedServiceSlugs,
    url: p.externalUrl,
    category: p.caseStudy.category,
    outcomes: p.caseStudy.outcomes,
    alt: p.caseStudy.preview.alt,
    problem: p.problem,
    evidenceNote: p.evidenceNote,
  })),
  services: seoServicePages.map(({ slug, includes, faqs, relatedWorkSlugs, heroDescription }) => {
    const proposal = serviceProposals.find((item) => item.slug === slug);
    if (!proposal) throw new Error(`No pricing for ${slug}`);
    return { ...proposal, includes, faqs, work: relatedWorkSlugs, heroDescription };
  }),
  articles: seoBlogPosts.map(({ title, slug, category, summary, readingTime }) => ({
    title, slug, category, summary, readingTime,
  })),
  experience,
  steps: processSteps.map(({ step, title, copy }) => ({ step, title, copy })),
  faq: seoFaqs,
};

export const images = workProjects.map(({ image }) => image);
