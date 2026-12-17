import { Question } from "@/components/portfolio/Question";
import Link from "next/link";

import {
  SeoPageShell,
  seoMutedTextClass,
} from "@/components/SeoPageShell";
import { seoFaqs } from "@/data/seo";
import { breadcrumbJsonLd, createPageMetadata, faqJsonLd } from "@/lib/seo";

export function generateMetadata() {
  return createPageMetadata({
    title: "Arun Acharya: Services, Pricing, and Project FAQ",
    description:
      "Answers about working with Arun Acharya on websites, applications, and custom software: services, pricing, timelines, remote work, and experience.",
    path: "/faq",
    keywords: [
      "Arun Acharya FAQ",
      "hire Arun Acharya",
      "software development pricing",
      "product engineering services",
    ],
  });
}

export default function FaqPage() {
  const schemas = [
    faqJsonLd(seoFaqs),
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "FAQ", path: "/faq" },
    ]),
  ];

  return (
    <SeoPageShell
      eyebrow="FAQ"
      illustration="phone"
      title="Working with me"
      description="Answers about pricing, delivery, and hiring me to build your website or app. If you have a specific project in mind, you can ask me directly."
    >
      {schemas.map((schema, index) => (
        <script
          key={`faq-schema-${index}`}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}

      <div className="faq-layout">
        <section aria-labelledby="faq-heading">
          <h2 id="faq-heading" className="sr-only">
            Questions and answers
          </h2>
          <div className="faq-list">
            {seoFaqs.map((faq) => (
              <Question key={faq.question} title={faq.question}>
                <p className={`text-base leading-8 ${seoMutedTextClass}`}>
                  {faq.answer}
                </p>
                {faq.question === "Do you work with clients outside India?" && (
                  <Link href="/locations" className="mt-3 inline-flex text-sm font-semibold text-brand underline underline-offset-4">
                    Remote collaboration details
                  </Link>
                )}
              </Question>
            ))}
          </div>
        </section>

        <nav
          aria-label="Related portfolio information"
          className="faq-related"
        >
          <h2 className="studio-label">Related information</h2>
          {[
            ["Compare services", "/services"],
            ["See exact pricing", "/pricing"],
            ["Read case studies", "/work"],
            ["Ask a question", "/contact"],
          ].map(([label, href]) => (
            <Link
              key={href}
              href={href}
              className="studio-text-link"
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </SeoPageShell>
  );
}
