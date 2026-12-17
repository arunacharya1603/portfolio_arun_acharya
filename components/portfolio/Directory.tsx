"use client";

import { Search, X } from "lucide-react";
import { Fragment, useRef, useState, type ReactNode } from "react";

type Entry = { id: string; group?: string; search: string; content: ReactNode };

export function Directory({ entries, noun, placeholder }: {
  entries: Entry[];
  noun: string;
  placeholder: string;
}) {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("");
  const groups = Array.from(new Set(entries.flatMap(entry => entry.group ? [entry.group] : [])));
  const input = useRef<HTMLInputElement>(null);
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const matches = entries.filter(entry =>
    (!group || entry.group === group) && terms.every(term => entry.search.toLowerCase().includes(term))
  );

  function clearSearch() {
    setQuery("");
    input.current?.focus();
  }

  return (
    <section aria-label={`${noun} directory`}>
      <div className="directory-toolbar">
        {groups.length > 0 && (
          <div className="directory-filters" role="group" aria-label="Project type">
            {["", ...groups].map(value => (
              <button key={value} type="button" aria-pressed={group === value}
                onClick={() => setGroup(value)}>
                {value || "All"}
              </button>
            ))}
          </div>
        )}
        <p className="directory-count" role="status">
          <strong>{matches.length}</strong> {noun}{matches.length === 1 ? "" : "s"}
        </p>
        <div className="directory-search" role="search">
          <Search size={18} aria-hidden="true" />
          <input ref={input} aria-label={`Search ${noun}s`} type="search" value={query}
            onChange={event => setQuery(event.target.value)} placeholder={placeholder} />
          {query && <button type="button" aria-label="Clear search" onClick={clearSearch}><X size={16} /></button>}
        </div>
      </div>
      <div className={groups.length ? "project-grid" : "guide-list"}>
        {matches.map(entry => <Fragment key={entry.id}>{entry.content}</Fragment>)}
      </div>
      {!matches.length && <div className="directory-empty">
        <h2>No matching {noun}s</h2>
        <p>Try another search or <button type="button" onClick={() => { setGroup(""); clearSearch(); }}>show all {noun}s</button>.</p>
      </div>}
    </section>
  );
}
