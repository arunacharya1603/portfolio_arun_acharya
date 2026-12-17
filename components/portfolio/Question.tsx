import { Plus } from "lucide-react";
import type { ReactNode } from "react";

export function Question({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="studio-question">
      <summary>{title}<Plus size={18} aria-hidden="true" /></summary>
      <div>{children}</div>
    </details>
  );
}
