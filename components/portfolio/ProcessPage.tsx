import Link from "next/link";
import { SeoPageShell } from "@/components/SeoPageShell";
import { processSteps } from "@/data/portfolio";

export function ProcessPageContent() {
  return (
    <SeoPageShell
      eyebrow="Process"
      illustration="roadmap"
      title="From brief to launch"
      description="You’ll review the scope, design, and working build at each stage. Here’s how we’ll make decisions together and prepare for launch."
    >
      <ol className="process-list">
        {processSteps.map(step => (
          <li key={step.step}>
            <span className="studio-label">{step.step}</span>
            <h2>{step.title}</h2>
            <p>{step.copy}</p>
          </li>
        ))}
      </ol>
      <section className="mt-14 studio-panel p-7 sm:p-10">
        <h2 className="text-2xl font-semibold tracking-tight">
          What makes the collaboration work
        </h2>
        <div className="mt-7 grid gap-8 md:grid-cols-3">
          {[
            [
              "Shared direction",
              "A written scope and a clear understanding of the audience before development begins.",
            ],
            [
              "Regular feedback",
              "Visible progress and focused review points, so decisions stay close to the work.",
            ],
            [
              "A considered handover",
              "Responsive checks, deployment readiness, and the context you need to manage what comes next.",
            ],
          ].map(([title, copy]) => (
            <div key={title}>
              <h3 className="text-base font-semibold">{title}</h3>
              <p className="mt-3 text-sm leading-7 text-subtle">{copy}</p>
            </div>
          ))}
        </div>
        <p className="mt-7 text-sm leading-7 text-subtle">
          Prepare your brief with the{" "}
          <Link href="/resources" className="text-brand underline underline-offset-4">project-planning resources</Link>
          {" "}and review the{" "}
          <Link href="/faq" className="text-brand underline underline-offset-4">hiring FAQ</Link>
          {" "}before we agree a scope.
        </p>
      </section>
    </SeoPageShell>
  );
}
