import { ChevronDown } from "lucide-react";

export function ReadingNav({ links }: { links: { id: string; title: string }[] }) {
  const list = <ol>{links.map(link => <li key={link.id}><a href={`#${link.id}`}>{link.title}</a></li>)}</ol>;
  return (
    <nav className="reading-nav" aria-label="On this page">
      <div className="hidden lg:block"><p className="studio-label">On this page</p>{list}</div>
      <details className="lg:hidden">
        <summary>On this page <ChevronDown size={16} aria-hidden="true" /></summary>{list}
      </details>
    </nav>
  );
}
