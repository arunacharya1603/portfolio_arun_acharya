import { ArrowUpRight } from "lucide-react";
import { Directory } from "@/components/portfolio/Directory";
import Link from "next/link";

import {
  SeoPageShell,
  seoMutedTextClass,
} from "@/components/SeoPageShell";
import { blogUrl, seoBlogPosts } from "@/data/seo-content";
import { siteConfig } from "@/lib/site";
import { breadcrumbJsonLd, createPageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return createPageMetadata({
    title: "Software & Product Engineering Blog | Arun Acharya",
    description:
      "Practical guides by Arun Acharya on websites, applications, UI/UX, API planning, SaaS development, technical SEO, and product scoping.",
    path: "/blog",
    keywords: [
      "Arun Acharya blog",
      "software engineering blog",
      "product development guides",
    ],
  });
}

export default function BlogPage() {
  const blogJsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": `${siteConfig.url}/blog#blog`,
    name: "Arun Acharya Software & Product Engineering Blog",
    url: `${siteConfig.url}/blog`,
    description:
      "Practical articles about small business websites, frontend revamps, UI/UX, API development, SaaS builds, and project scoping by Arun Acharya.",
    author: { "@id": siteConfig.personId },
    blogPost: seoBlogPosts.map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      url: blogUrl(post.slug),
      datePublished: post.datePublished,
      dateModified: post.dateModified,
      author: { "@id": siteConfig.personId },
    })),
  };

  const schemas = [
    blogJsonLd,
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Blog", path: "/blog" },
    ]),
  ];

  return (
    <SeoPageShell
      eyebrow="Blog"
      illustration="book"
      title="Website &amp; product guides"
      description="Decide what to build first, when to redesign a frontend, and how design and API choices affect your project scope."
    >
      {schemas.map((schema, index) => (
        <script
          key={`blog-schema-${index}`}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}

      <section className="byline">
        <p className={`text-sm leading-7 ${seoMutedTextClass}`}>
          Written by{" "}
          <Link
            href="/blog/author/arun-acharya"
            className="font-semibold text-brand"
          >
            Arun Acharya
          </Link>
          , a software and product engineer building websites, applications,
          and custom software.
        </p>
      </section>

      <Directory noun="guide" placeholder="Search guides by topic" entries={seoBlogPosts.map(post => ({
        id: post.slug,
        search: [post.title, post.category, post.description, ...post.keywords].join(" "),
        content: (
          <article className="guide-record">
            <div className="guide-meta"><p className="studio-label">{post.category}</p><p>{post.readingTime}</p></div>
            <div>
              <h2><Link href={`/blog/${post.slug}`}>{post.title}</Link></h2>
              <p className="mt-3 text-subtle">{post.description}</p>
              <p className="guide-keywords">{post.keywords.slice(0, 3).join(" · ")}</p>
            </div>
            <Link className="studio-text-link" href={`/blog/${post.slug}`}>Read guide <ArrowUpRight size={16} aria-hidden="true" /></Link>
          </article>
        ),
      }))} />
    </SeoPageShell>
  );
}
