import { SeoPageShell } from "@/components/SeoPageShell";
import Link from "next/link";
import { ArrowRight, Check, Clock3 } from "lucide-react";
import { servicePackages } from "@/data/seo";
import styles from "./pricing.module.css";

function PackageComparison() {
  return (
    <section className={styles.comparison} aria-labelledby="packages-title">
      <div className={styles.toolbar}>
        <div>
          <h2 id="packages-title">Project packages</h2>
          <p>Select a package to see its scope and delivery time.</p>
        </div>
        <fieldset className={styles.currencies}>
          <legend className="sr-only">Display currency</legend>
          {["USD", "INR"].map(currency => (
            <label key={currency}>
              <input type="radio" name="currency" value={currency} defaultChecked={currency === "USD"} />
              <span>{currency}</span>
            </label>
          ))}
        </fieldset>
      </div>
      <fieldset className={styles.packages}>
        <legend className="sr-only">Choose a project package, prices shown are starting prices</legend>
        <div className={styles.picker}>
          {servicePackages.map((pkg, index) => {
            const usd = "$" + pkg.startingPriceUSD.toLocaleString("en-US");
            const inr = "₹" + pkg.startingPriceINR.toLocaleString("en-IN");
            return (
              <div key={pkg.slug} className={styles.choice}>
                <input
                  type="radio"
                  name="package"
                  id={pkg.slug}
                  defaultChecked={index === 0}
                  aria-controls={pkg.slug + "-scope"}
                />
                <label className={styles.option} htmlFor={pkg.slug}>
                  <span className={styles.dot} aria-hidden="true" />
                  <span>{pkg.name}</span>
                  <span className={styles.optionPrice}>
                    <span className="sr-only">Starting at </span>
                    <span className={styles.usd}>{usd}</span><span className={styles.inr}>{inr}</span>
                  </span>
                </label>
                <article id={pkg.slug + "-scope"} className={styles.scope} aria-labelledby={pkg.slug + "-title"}>
                  <h3 id={pkg.slug + "-title"}>{pkg.name}</h3>
                  <p className={styles.audience}>{pkg.bestFor}</p>
                  <p className={styles.amount}>
                    <span>Starting at</span>
                    <strong className={styles.usd}>{usd} <small>USD</small></strong>
                    <strong className={styles.inr}>{inr} <small>INR</small></strong>
                  </p>
                  <h4>Included scope</h4>
                  <ul>{pkg.features.map(feature => (
                    <li key={feature}><Check aria-hidden="true" size={15} />{feature}</li>
                  ))}</ul>
                  <p className={styles.delivery}><Clock3 aria-hidden="true" size={16} /><span><b>Delivery</b> {pkg.delivery}</span></p>
                  <Link className={styles.link} href={`/services/${pkg.slug}#pricing`}>
                    View full scope<span className="sr-only"> for {pkg.name}</span><ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </article>
              </div>
            );
          })}
          <aside className={styles.planner}>
            <h3>Still working out the scope?</h3>
            <p>Compare packages and prepare a brief with the website cost planner.</p>
            <Link className={styles.link} href="/tools/website-cost-planner">
              Open the planner <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </aside>
        </div>
      </fieldset>
    </section>
  );
}

export function PricingPageContent() {
  return (
    <SeoPageShell
      eyebrow="Pricing"
      title="Website &amp; app pricing"
      description="Clear starting points. A scope that fits. Your final proposal reflects the work, integrations, content, and timeline your project needs."
      illustration="project-scope"
    >
      <PackageComparison />
    </SeoPageShell>
  );
}
