"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CalendarDays } from "lucide-react";
import { createContext, useContext, useState, type ReactNode } from "react";
import type { HomePlan } from "./content";
import { ProjectLink } from "./HomeControls";
import styles from "./home.module.css";

type Currency = keyof HomePlan["prices"];
const CurrencyContext = createContext<{
  currency: Currency;
  setCurrency: (code: Currency) => void;
}>({
  currency: "USD",
  setCurrency: () => {},
});

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrency] = useState<Currency>("USD");
  return (
    <CurrencyContext.Provider value={{ currency, setCurrency }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function StartingRates({
  landing,
  business,
}: {
  landing: HomePlan["prices"];
  business: HomePlan["prices"];
}) {
  const { currency } = useContext(CurrencyContext);
  return (
    <a className={styles.rates} href="#pricing">
      <span>Landing pages from {landing[currency]}</span>
      <b aria-hidden>·</b>
      <span>Business sites from {business[currency]}</span>
    </a>
  );
}

export function Pricing({ plans }: { plans: HomePlan[] }) {
  const { currency, setCurrency } = useContext(CurrencyContext);
  const [selected, setSelected] = useState("small-business-websites");

  return (
    <section id="pricing" className={styles.pricing} aria-label="Interactive pricing">
      <div className={`${styles.wrap} ${styles.estimator}`}>
        <h2>
          What would you
          <br /> like to <em>build?</em>
        </h2>
        <p className={styles.lead}>
          Choose a project to see what’s included, how much to budget and how long it usually takes.
        </p>
        <fieldset>
          <legend className="sr-only">Choose a project type</legend>
          {plans.map((plan) => (
            <label key={plan.slug}>
              <input
                type="radio"
                name="project"
                className="sr-only"
                checked={plan.slug === selected}
                value={plan.slug}
                aria-controls="home-quote"
                onChange={() => setSelected(plan.slug)}
              />
              <span>
                A {plan.title.toLowerCase()}
                <ArrowRight aria-hidden size={20} />
              </span>
            </label>
          ))}
        </fieldset>
        <div id="home-quote" className={styles.plan}>
          <div className={styles.currency} role="group" aria-label="Currency">
            {(["USD", "INR"] as const).map((code) => (
              <button
                type="button"
                key={code}
                onClick={() => setCurrency(code)}
                aria-pressed={currency === code}
              >
                {code}
              </button>
            ))}
          </div>
          <div className={styles.quotes} aria-live="polite">
            {plans.map(({ slug, title, example, description, delivery, prices }) => (
              <article key={slug} aria-hidden={slug !== selected} className={styles.quote}>
                <h3>{title}</h3>
                <p className={styles.money}>
                  Starting at <strong>{prices[currency]}</strong>
                </p>
                <p className={styles.time}>
                  <CalendarDays size={18} aria-hidden />
                  {delivery}
                </p>
                <p className={styles.description}>{description}</p>
                <div className={styles.actions}>
                  <ProjectLink>Request a proposal</ProjectLink>
                  <Link href={`/services/${slug}#pricing`} className={styles.textLink}>
                    See full scope <ArrowRight size={18} aria-hidden />
                  </Link>
                </div>
                <Link href={example.href} className={styles.example}>
                  <Image src={example.image} width={84} height={51} alt="" />
                  <span>
                    <small>Related project</small>
                    <strong>{example.title}</strong>
                  </span>
                  <ArrowUpRight size={18} aria-hidden />
                </Link>
              </article>
            ))}
          </div>
        </div>
        <Link className={styles.planner} href="/tools/website-cost-planner">
          Need a closer estimate?{" "}
          <strong>
            Open the planner <ArrowUpRight aria-hidden size={18} />
          </strong>
        </Link>
      </div>
    </section>
  );
}
