"use client";

import { ArrowRight, ArrowUpRight, CheckCircle2, Send } from "lucide-react";
import { createContext, useContext, useState, type FormEvent, type ReactNode } from "react";

import type { ServiceProposal } from "@/data/service-proposals";
import type { SeoServicePage } from "@/data/seo-content";
import { inputClass } from "@/components/ui/control-styles";
import { GlassLink } from "@/components/ui/glass-link";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/site";
import { submitProjectInquiry } from "@/lib/submit-project-inquiry";

function Field({
  label,
  name,
  type = "text",
  placeholder,
  required,
  autoComplete,
}: {
  label: string;
  name: string;
  type?: string;
  placeholder: string;
  required?: boolean;
  autoComplete?: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-ink">
        {label}
        {required ? " (required)" : " (optional)"}
      </span>
      <input
        className={inputClass}
        name={name}
        type={type}
        placeholder={placeholder}
        required={required}
        autoComplete={autoComplete}
      />
    </label>
  );
}

type ProposalSelection = {
  selectedPackage: string;
  setSelectedPackage: (name: string) => void;
  defaultPackage: string;
};

const ProposalContext = createContext<ProposalSelection | null>(null);

export function ProposalProvider({ defaultPackage, children }: {
  defaultPackage: string;
  children: ReactNode;
}) {
  const [selectedPackage, setSelectedPackage] = useState(defaultPackage);
  return (
    <ProposalContext.Provider value={{ selectedPackage, setSelectedPackage, defaultPackage }}>
      {children}
    </ProposalContext.Provider>
  );
}

function useProposalSelection() {
  const selection = useContext(ProposalContext);
  if (!selection) throw new Error("Proposal selection requires a ProposalProvider");
  return selection;
}

export function DiscussScopeLink({ name, recommended }: { name: string; recommended?: boolean }) {
  const { setSelectedPackage } = useProposalSelection();

  return (
    <GlassLink
      flat
      href="#proposal"
      variant={recommended ? "primary" : "secondary"}
      className="mt-auto"
      onClick={event => {
        if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
        setSelectedPackage(name);
      }}
    >
      Discuss this scope <span className="sr-only">for {name}</span>
      <ArrowRight aria-hidden="true" className="h-4 w-4" />
    </GlassLink>
  );
}

export function ServiceProposalForm({
  service,
  proposal,
  submitLabel = "Request a scoped proposal",
}: {
  service: SeoServicePage;
  proposal: ServiceProposal;
  submitLabel?: string;
}) {
  const { selectedPackage, setSelectedPackage, defaultPackage } = useProposalSelection();
  const [submitStatus, setSubmitStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const goal = String(data.get("goal") || "");
    const requirements = String(data.get("requirements") || "");
    const references = String(data.get("references") || "Not provided");
    setSubmitStatus("submitting");

    try {
      await submitProjectInquiry({
        source: `service-proposal:${service.slug}`,
        companyFax: String(data.get("companyFax") ?? ""),
        service: service.navLabel,
        package: String(data.get("package") || selectedPackage),
        name: String(data.get("name") || ""),
        email: String(data.get("email") || ""),
        company: String(data.get("company") || "Not provided"),
        website: String(data.get("website") || "Not provided"),
        stage: String(data.get("stage") || "Not provided"),
        budget: String(data.get("budget") || "Not provided"),
        timeline: String(data.get("timeline") || "Not provided"),
        connection: String(data.get("connection") || "Email"),
        goal,
        requirements,
        references,
        message: [
          goal,
          `Requirements / blockers: ${requirements}`,
          `References: ${references}`,
        ].join("\n\n"),
      });
      form.reset();
      setSelectedPackage(defaultPackage);
      setSubmitStatus("success");
    } catch {
      setSubmitStatus("error");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Your name"
          name="name"
          placeholder="Name"
          autoComplete="name"
          required
        />
        <Field
          label="Work email"
          name="email"
          type="email"
          placeholder="you@company.com"
          autoComplete="email"
          required
        />
        <Field
          label="Company or product"
          name="company"
          placeholder="Company name"
          autoComplete="organization"
        />
        <Field
          label="Current website"
          name="website"
          type="url"
          placeholder="https://"
          autoComplete="url"
        />
      </div>

      <fieldset>
        <legend className="text-sm font-semibold text-ink">
          Preferred engagement
        </legend>
        <div className="mt-3 grid gap-2 md:grid-cols-3">
          {proposal.packages.map((item) => {
            const selected = selectedPackage === item.name;

            return (
              <label
                key={item.name}
                className={`cursor-pointer rounded-lg border p-4 transition-colors focus-within:ring-2 focus-within:ring-brand focus-within:ring-offset-2 ${
                  selected
                    ? "border-brand/30 bg-brand-soft"
                    : "border-line bg-surface hover:border-line"
                }`}
              >
                <input
                  type="radio"
                  name="package"
                  value={item.name}
                  checked={selected}
                  onChange={() => setSelectedPackage(item.name)}
                  className="sr-only"
                />
                <span className="flex items-start justify-between gap-3">
                  <span className="text-sm font-semibold text-ink">
                    {item.name}
                  </span>
                  {selected ? (
                    <CheckCircle2
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-brand"
                    />
                  ) : null}
                </span>
                <span className="mt-2 block text-xs leading-5 text-subtle">
                  {item.priceUSD} / {item.priceINR}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-semibold text-ink">Project stage</span>
          <select name="stage" required defaultValue="" className={inputClass}>
            <option value="" disabled>
              Select stage
            </option>
            <option>New idea / starting from zero</option>
            <option>Designs are ready</option>
            <option>Existing product needs improvement</option>
            <option>Already in development</option>
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-semibold text-ink">Working budget</span>
          <select name="budget" required defaultValue="" className={inputClass}>
            <option value="" disabled>
              Select a range
            </option>
            <option>Under USD 500 / INR 40,000</option>
            <option>USD 500-1,500 / INR 40,000-1,20,000</option>
            <option>USD 1,500-3,000 / INR 1,20,000-2,50,000</option>
            <option>USD 3,000+ / INR 2,50,000+</option>
            <option>Need help defining the budget</option>
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-semibold text-ink">
            Target timeline
          </span>
          <select
            name="timeline"
            required
            defaultValue=""
            className={inputClass}
          >
            <option value="" disabled>
              Select timeline
            </option>
            <option>As soon as practical</option>
            <option>Within 2 weeks</option>
            <option>Within 1 month</option>
            <option>1-3 months</option>
            <option>Flexible / planning stage</option>
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-semibold text-ink">
            Preferred connection
          </span>
          <select
            name="connection"
            required
            defaultValue="Email"
            className={inputClass}
          >
            <option>Email</option>
            <option>LinkedIn message</option>
            <option>Video call after scope review</option>
          </select>
        </label>
      </div>

      <label className="block">
        <span className="text-sm font-semibold text-ink">
          What should this project achieve?
        </span>
        <textarea
          className={`${inputClass} min-h-28 resize-y`}
          name="goal"
          placeholder="For example: increase qualified demo requests, launch an MVP, or make an existing product easier to use."
          required
        />
      </label>

      <label className="block">
        <span className="text-sm font-semibold text-ink">
          Requirements or current blockers (optional)
        </span>
        <textarea
          className={`${inputClass} min-h-36 resize-y`}
          name="requirements"
          placeholder="Share the features, pages, integrations, constraints, or problems already known."
        />
      </label>

      <label className="block">
        <span className="text-sm font-semibold text-ink">
          References or useful links
        </span>
        <textarea
          className={`${inputClass} min-h-24 resize-y`}
          name="references"
          placeholder="Competitors, inspiration, Figma, documents, or an existing product URL."
        />
      </label>

      <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
        <p
          aria-live="polite"
          className={`max-w-md text-xs leading-5 ${
            submitStatus === "error"
              ? "text-red-700"
              : submitStatus === "success"
                ? "text-emerald-700"
                : "text-subtle"
          }`}
        >
          {submitStatus === "success"
            ? "Proposal sent. I’ll review it and reply with the next step."
            : submitStatus === "error"
              ? "Couldn’t email the proposal. Your details are still here. Retry or use the email link below."
              : "Your brief, entry page and referral source are emailed to Arun for follow-up."}
        </p>
        <Button flat
          variant="accent"
          type="submit"
          disabled={submitStatus === "submitting"}
          className="w-full sm:w-auto"
        >
          {submitStatus === "submitting"
            ? "Sending..."
            : submitLabel}
          <Send aria-hidden="true" className="h-4 w-4" />
        </Button>
      </div>

      <div className="hidden" aria-hidden="true">
        <label>
          Leave this empty
          <input name="companyFax" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <a
        className="block break-all text-sm text-brand underline underline-offset-4"
        href={`mailto:${siteConfig.email}`}
      >
        Email Arun directly: {siteConfig.email}
      </a>
      <a
        href={siteConfig.linkedin}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-2 text-sm font-semibold text-brand transition hover:text-ink"
      >
        Prefer a short introduction first? Connect on LinkedIn
        <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
      </a>
    </form>
  );
}
