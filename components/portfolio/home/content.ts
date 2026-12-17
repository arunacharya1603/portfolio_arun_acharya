import { servicePackages } from "@/data/seo";
import { getWorkProjectBySlug } from "@/data/work-projects";

export const homeCapabilities = [
  {
    name: "Business websites",
    description: "Show what you do, answer buyers’ questions and make it easy to enquire.",
    href: "/services/small-business-websites",
    art: "globe",
  },
  {
    name: "Web apps & MVPs",
    description: "Turn a manual process into a tool your team or customers can use.",
    href: "/services/web-apps-saas",
    art: "parcel",
  },
  {
    name: "UI/UX redesign",
    description: "Simplify confusing screens, from the first visit to the final booking.",
    href: "/services/ui-ux-design",
    art: "project-scope",
  },
  {
    name: "Frontend development",
    description: "Bring your designs to life in React or Next.js, across phones and desktops.",
    href: "/services/frontend-development",
    art: "laptop",
  },
];

function feature(slug: string, category: string, summary: string, title?: string) {
  const project = getWorkProjectBySlug(slug);
  if (!project) throw new Error(`Unknown homepage project: ${slug}`);
  // Keep full case studies out of the client gallery payload.
  const { href, shortName, image, imageSize } = project;
  return { slug, href, title: title ?? shortName, image, imageSize, category, summary };
}

export const featuredProjects = [
  feature(
    "transcendence",
    "Immersive product site",
    "I built the public site, interactive hardware pages, and dashboard interfaces for a holographic technology platform.",
  ),
  feature(
    "heyclo-clo-ai",
    "Animated landing page",
    "I built the product launch page, with animations that follow the scroll on desktop and mobile.",
    "HeyClo",
  ),
  feature(
    "proofcohort",
    "Learning platform",
    "I built the public pages that help students explore programs, compare fees, and understand the certification process.",
    "ProofCohort",
  ),
  feature(
    "pivotal-physiocare",
    "Healthcare website",
    "I connected care options, practitioner profiles, and local coverage with home-visit enquiries.",
  ),
  feature(
    "samriddhi-interiors",
    "Interior design website",
    "I designed a path from browsing completed interiors to requesting a consultation.",
  ),
  feature(
    "sound-of-meme",
    "Music platform",
    "I led frontend development for the song creation screens, playlists, music player and search.",
  ),
  feature(
    "chainreach-ai",
    "SaaS dashboards",
    "I built campaign dashboards and negotiation workflows for creators and brands.",
  ),
  feature(
    "nursephysiowala",
    "Healthcare marketplace",
    "I built the frontend for people searching for home nursing and physiotherapy services, including the first steps of a care request.",
  ),
];

export type FeaturedProject = (typeof featuredProjects)[number];

function plan(slug: string, title: string, description: string, exampleSlug: string) {
  const pkg = servicePackages.find((item) => item.slug === slug);
  const example = featuredProjects.find((item) => item.slug === exampleSlug);
  if (!pkg || !example) throw new Error(`Missing homepage package or example: ${slug}`);
  return {
    slug,
    title,
    description,
    example,
    delivery: pkg.delivery.split(";")[0].replace("-", "–"),
    prices: {
      USD: "$" + pkg.startingPriceUSD.toLocaleString("en-US"),
      INR: "₹" + pkg.startingPriceINR.toLocaleString("en-IN"),
    },
  };
}

export const homePlans = [
  plan(
    "landing-pages",
    "Landing page",
    "One responsive page, contact form, basic SEO, and one revision.",
    "heyclo-clo-ai",
  ),
  plan(
    "small-business-websites",
    "Business website",
    "Up to five custom pages, technical SEO, an enquiry form and two revisions.",
    "samriddhi-interiors",
  ),
  plan(
    "web-apps-saas",
    "Custom web app",
    "Frontend, backend, database and deployment. Larger apps quoted separately.",
    "chainreach-ai",
  ),
];

export type HomePlan = (typeof homePlans)[number];
