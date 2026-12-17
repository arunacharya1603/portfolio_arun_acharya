import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Box, Plus } from "lucide-react";
import { AnalyticsPreferencesButton } from "@/components/AnalyticsConsent";
import { workProjects } from "@/data/work-projects";
import { siteConfig } from "@/lib/site";
import { featuredProjects, homeCapabilities, homePlans } from "./home/content";
import { Brand, HomeHeader, ProjectLink } from "./home/HomeControls";
import { CurrencyProvider, Pricing, StartingRates } from "./home/Pricing";
import { ProjectGallery } from "./home/ProjectGallery";
import styles from "./home/home.module.css";

const workflow = [
  [
    "Agree on the brief",
    "We decide who the site is for and what visitors should do. I put the scope, cost and timeline in writing.",
  ],
  [
    "Review a working version",
    "Try the main screens on your own device and tell me where things feel unclear. I refine the design as I build.",
  ],
  [
    "Launch and hand over",
    "I check the site across devices, test the forms and deploy it. Then I walk you through how to manage it.",
  ],
];

const questions = [
  [
    "What should I send you first?",
    "A link to your current site or a short description of your idea is enough to start. Tell me who it’s for, what you want visitors to do and any budget or deadline you’re working with.",
  ],
  [
    "Can you improve my existing site?",
    "Yes. I can review your current site, find where visitors get stuck and focus on the pages, forms or mobile layouts that need attention.",
  ],
  [
    "What affects the final price?",
    "Page count, custom features and integrations such as payments or booking systems all affect the scope. We’ll agree on the final quote before I start building.",
  ],
  [
    "Do you work with clients outside India?",
    "Yes. I work with clients worldwide. We can review progress through shared previews and written updates, with calls scheduled around your time zone.",
  ],
];

const footerLinks = {
  Explore: [
    ["All projects", "/work"],
    ["Services", "/services"],
    ["Full pricing", "/pricing"],
    ["Contact", "/contact"],
  ],
  About: [
    ["About me", "/about"],
    ["Experience", "/experience"],
    ["Process", "/process"],
    ["Packages", "/packages"],
  ],
  Resources: [
    ["Cost planner", "/tools/website-cost-planner"],
    ["seo-engineering", "/packages/seo-engineering"],
    ["Blog", "/blog"],
    ["FAQ", "/faq"],
  ],
};

function Hero() {
  return (
    <section className={styles.hero}>
      <div className={styles.wrap}>
        <div>
          {/* Full navigation keeps the standalone experience out of Next's prefetch queue. */}
          <a className={styles.worldLink} href="/world">
            <Box size={17} aria-hidden />
            Portfolio in 3D
            <ArrowRight size={15} aria-hidden />
          </a>
          <h1>
            Websites that turn
            <br />
            <em>visits into enquiries.</em>
          </h1>
          <p className={styles.lead}>
            I’m Arun, a software and product engineer. I build websites and web apps that help
            customers find your services, trust your work, and get in touch.
          </p>
          <div className={styles.actions}>
            <ProjectLink>Start a project</ProjectLink>
            <a href="#work" className={styles.textLink}>
              Explore my work <ArrowDown size={18} aria-hidden />
            </a>
          </div>
          <StartingRates landing={homePlans[0].prices} business={homePlans[1].prices} />
        </div>
        <Image
          className={styles.heroArt}
          src="/illustrations/home-studio.webp"
          alt=""
          width={1250}
          height={832}
          quality={94}
          priority
          sizes="(max-width: 430px) 85vw, (max-width: 720px) 365px, (max-width: 1440px) 42vw, 600px"
        />
      </div>
    </section>
  );
}

function Services() {
  return (
    <section id="services" className={`${styles.wrap} ${styles.services}`}>
      <div className={styles.headline}>
        <h2>How I can help</h2>
        <Link href="/services" className={styles.textLink}>
          All services <ArrowRight size={18} aria-hidden />
        </Link>
      </div>
      <div className={styles.offers}>
        {homeCapabilities.map(({ name, description, art, href }) => (
          <Link key={href} href={href} className={styles.capability}>
            <Image
              src={`/illustrations/${art}.webp`}
              alt=""
              width={190}
              height={126}
              className={styles.sketch}
            />
            <div>
              <h3>
                {name}
                <ArrowUpRight size={18} aria-hidden />
              </h3>
              <p>{description}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

function About() {
  return (
    <>
      <section id="about" className={`${styles.wrap} ${styles.about}`}>
        <div id="story">
          <h2>
            Work directly with me,
            <br /> from brief to <em>launch.</em>
          </h2>
          <p className={styles.copy}>
            I’m Arun Acharya. I design the screens, write the code and handle deployment. When you
            have a question, you’ll talk to the person building your product.
          </p>
          <div className={styles.actions}>
            <Link className={styles.textLink} href="/about">
              More about me <ArrowUpRight size={18} aria-hidden />
            </Link>
            <Link className={styles.textLink} href="/process">
              My process <ArrowUpRight size={18} aria-hidden />
            </Link>
          </div>
        </div>
        <ol>
          {workflow.map(([title, description], index) => (
            <li key={title}>
              <span aria-hidden>0{index + 1}</span>
              <div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section className={`${styles.wrap} ${styles.questions}`} id="faq">
        <div>
          <h2>Before we start</h2>
          <Link className={styles.textLink} href="/faq">
            See all FAQs <ArrowRight size={18} aria-hidden />
          </Link>
        </div>
        <div>
          {questions.map(([question, answer]) => (
            <details key={question}>
              <summary>
                {question}
                <Plus size={22} aria-hidden />
              </summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}

function Contact() {
  return (
    <section id="contact" className={styles.contact}>
      <div className={styles.wrap}>
        <div>
          <h2>
            Tell me about <em>your project.</em>
          </h2>
          <p className={styles.copy}>
            Send me your idea or a link to your current site. I’ll suggest a scope, timeline and
            starting budget.
          </p>
          <div className={styles.actions}>
            <ProjectLink>Start a project</ProjectLink>
            <ProjectLink booking className={styles.textLink}>
              Book a 30-minute call
            </ProjectLink>
          </div>
        </div>
        <Image
          className={styles.letter}
          src="/illustrations/letter.webp"
          alt=""
          width={510}
          height={338}
          unoptimized
        />
      </div>
    </section>
  );
}

function HomeFooter() {
  return (
    <footer className={styles.footer}>
      <div className={`${styles.wrap} ${styles.foot}`}>
        <div className={styles.signature}>
          <Brand />
          <p>{siteConfig.jobTitle}</p>
          <a href={`mailto:${siteConfig.email}`}>
            {siteConfig.email}
            <ArrowUpRight aria-hidden size={14} />
          </a>
        </div>
        {Object.entries(footerLinks).map(([label, links]) => (
          <nav aria-label={label} key={label}>
            <h3>{label}</h3>
            {links.map(([title, href]) => (
              <Link key={href} href={href}>
                {title}
              </Link>
            ))}
          </nav>
        ))}
      </div>
      <div className={`${styles.wrap} ${styles.base}`}>
        <span>
          © {new Date().getFullYear()} {siteConfig.name}
        </span>
        <div>
          <Link href="/privacy">Privacy</Link>
          <AnalyticsPreferencesButton />
          <a href={siteConfig.github} target="_blank" rel="noopener noreferrer">
            GitHub <ArrowUpRight size={14} aria-hidden />
          </a>
          <a href={siteConfig.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn <ArrowUpRight size={14} aria-hidden />
          </a>
        </div>
      </div>
    </footer>
  );
}

export default function HomePage() {
  return (
    <div className={styles.home} id="top">
      <a href="#main-content" className={styles.skip}>
        Skip to content
      </a>
      <HomeHeader />
      <main id="main-content">
        <CurrencyProvider>
          <Hero />
          <ProjectGallery
            projects={featuredProjects}
            total={workProjects.length}
            demos={workProjects.filter((project) => project.status.includes("Demo")).length}
          />
          <Services />
          <Pricing plans={homePlans} />
        </CurrencyProvider>
        <About />
        <Contact />
      </main>
      <HomeFooter />
    </div>
  );
}
