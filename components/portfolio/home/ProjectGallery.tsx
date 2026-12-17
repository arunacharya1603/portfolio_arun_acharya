"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import { useRef, useState, type KeyboardEvent } from "react";
import type { FeaturedProject } from "./content";
import styles from "./home.module.css";

type Direction = 1 | -1;

function Arrows({
  move,
  preview = false,
}: {
  move: (direction: Direction) => void;
  preview?: boolean;
}) {
  const name = preview ? "project preview" : "project";
  return (
    <div className={styles.arrows}>
      <button type="button" aria-label={`Previous ${name}`} onClick={() => move(-1)}>
        <ArrowLeft size={21} aria-hidden />
      </button>
      <button type="button" aria-label={`Next ${name}`} onClick={() => move(1)}>
        <ArrowRight size={21} aria-hidden />
      </button>
    </div>
  );
}

function scrollBehavior() {
  return matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

type GalleryProps = { projects: FeaturedProject[]; total: number; demos: number };

export function ProjectGallery({ projects, total, demos }: GalleryProps) {
  const strip = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const [active, setActive] = useState<number | null>(null);
  const project = active === null ? null : projects[active];

  function move(direction: Direction) {
    const row = strip.current;
    if (!row) return;
    // Tiles have alternating widths. Clamp the last positions to the actual scroll limit.
    const first = row.children[0] as HTMLElement;
    const end = row.scrollWidth - row.clientWidth;
    const stops = Array.from(row.children, (item) =>
      Math.min(end, (item as HTMLElement).offsetLeft - first.offsetLeft),
    );
    const left =
      direction === 1
        ? (stops.find((stop) => stop > row.scrollLeft + 3) ?? 0)
        : (stops.reverse().find((stop) => stop < row.scrollLeft - 3) ?? end);
    row.scrollTo({ left, behavior: scrollBehavior() });
  }

  function changePreview(direction: Direction) {
    setActive((current) =>
      current === null ? null : (current + direction + projects.length) % projects.length,
    );
    dialog.current?.scrollTo(0, 0);
  }

  function onKey(event: KeyboardEvent<HTMLElement>) {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const direction = event.key === "ArrowRight" ? 1 : -1;
    if (dialog.current?.open) return changePreview(direction);
    const cards = Array.from(strip.current?.querySelectorAll("a") ?? []);
    const index = cards.indexOf(event.target as HTMLAnchorElement);
    if (index < 0) return move(direction);
    const next = cards[(index + direction + cards.length) % cards.length];
    next.focus({ preventScroll: true });
    next.parentElement?.scrollIntoView({
      block: "nearest",
      inline: "start",
      behavior: scrollBehavior(),
    });
  }

  return (
    <section className={styles.gallery} id="work" aria-labelledby="gallery-title" onKeyDown={onKey}>
      <div className={`${styles.wrap} ${styles.headline}`} id="projects">
        <h2 id="gallery-title">Selected projects</h2>
        <Arrows move={move} />
      </div>
      <div
        ref={strip}
        className={styles.strip}
        tabIndex={0}
        role="group"
        aria-label="Project gallery"
        data-lenis-prevent-touch
        data-lenis-prevent-horizontal
      >
        {projects.map(({ slug, title, href, image, imageSize, category }, index) => (
          <article key={slug} className={styles.tile} data-project={slug}>
            <a
              href={href}
              aria-haspopup="dialog"
              aria-label={`Preview ${title}, ${category}`}
              onClick={(event) => {
                if (
                  event.metaKey ||
                  event.shiftKey ||
                  event.ctrlKey ||
                  event.altKey ||
                  !dialog.current?.showModal
                )
                  return;
                event.preventDefault();
                setActive(index);
                dialog.current.showModal();
              }}
            >
              <div className={styles.shot}>
                <Image className={styles.backdrop} src={image} alt="" width={96} height={60} />
                <Image
                  className={styles.screen}
                  src={image}
                  alt={`${title} website`}
                  {...imageSize}
                  sizes="(max-width: 720px) 71vw, (max-width: 940px) 55vw, (max-width: 1440px) 39vw, 560px"
                  quality={90}
                />
              </div>
              <div className={styles.credit}>
                <div>
                  <h3>{title}</h3>
                  <p>{category}</p>
                </div>
                <ArrowUpRight aria-hidden size={24} />
              </div>
            </a>
          </article>
        ))}
      </div>
      <div className={`${styles.wrap} ${styles.more}`}>
        <Link href="/work" className={styles.textLink} aria-describedby="portfolio-counts">
          View all {total} projects <ArrowRight size={18} aria-hidden />
        </Link>
        <span id="portfolio-counts" className="sr-only">
          Projects in this portfolio: {total}. Interface demos: {demos}.
        </span>
      </div>
      <dialog
        ref={dialog}
        className={styles.preview}
        data-lenis-prevent
        aria-labelledby="case-name"
        onClose={() => setActive(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className={styles.previewBody}>
          <div className={styles.previewBar}>
            <h2 id="case-name" aria-live="polite">
              {project?.title}
            </h2>
            <button
              type="button"
              aria-label="Close preview"
              onClick={() => dialog.current?.close()}
            >
              <X size={22} aria-hidden />
            </button>
          </div>
          {project && (
            <>
              <Image
                className={styles.previewImage}
                src={project.image}
                alt={`${project.title} website`}
                {...project.imageSize}
                sizes="(max-width: 800px) 88vw, 720px"
                quality={90}
                loading="eager"
                draggable={false}
                onPointerDown={(event) => {
                  if (event.isPrimary) swipe.current = { x: event.clientX, y: event.clientY };
                }}
                onPointerCancel={() => {
                  swipe.current = null;
                }}
                onPointerUp={(event) => {
                  const start = swipe.current;
                  swipe.current = null;
                  if (!start || !event.isPrimary) return;
                  const dx = event.clientX - start.x;
                  if (Math.abs(dx) > Math.max(40, Math.abs(event.clientY - start.y)))
                    changePreview(dx < 0 ? 1 : -1);
                }}
              />
              <p>{project.summary}</p>
              <div className={styles.previewLinks}>
                <Link href={project.href} className={styles.textLink}>
                  View case study <ArrowUpRight size={18} aria-hidden />
                </Link>
                <Arrows move={changePreview} preview />
              </div>
            </>
          )}
        </div>
      </dialog>
    </section>
  );
}
