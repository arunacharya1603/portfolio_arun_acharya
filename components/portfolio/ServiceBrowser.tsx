"use client";

import { useState, type ReactNode } from "react";
import { ChevronRight } from "lucide-react";

type ServiceEntry = {
  slug: string;
  title: string;
  details: ReactNode;
};

export function ServiceBrowser({ entries }: { entries: ServiceEntry[] }) {
  const [selected, setSelected] = useState(entries[0].slug);

  return (
    <section className="service-browser" aria-label="Compare services">
      <div>
        <label className="service-select">
          Choose a service
          <select value={selected} onChange={event => setSelected(event.target.value)}>
            {entries.map(({ slug, title }) => <option key={slug} value={slug}>{title}</option>)}
          </select>
        </label>
        <fieldset className="service-options">
          <legend>Choose a service</legend>
          {entries.map(({ slug, title }) => (
            <label key={slug}>
              <input type="radio" name="service" value={slug}
                className="sr-only" checked={selected === slug}
                aria-controls={slug} onChange={() => setSelected(slug)} />
              <span>{title}<ChevronRight size={16} aria-hidden="true" /></span>
            </label>
          ))}
        </fieldset>
      </div>
      <div aria-live="polite" aria-atomic="false">
        {entries.map(entry => (
          <article key={entry.slug} id={entry.slug} hidden={selected !== entry.slug}>
            {entry.details}
          </article>
        ))}
      </div>
    </section>
  );
}
