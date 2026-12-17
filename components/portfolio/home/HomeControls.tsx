"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { trackClick, type ClickLocation } from "@/lib/analytics";
import { siteConfig } from "@/lib/site";
import styles from "./home.module.css";

export function Brand() {
  return (
    <a href="#top" className={styles.brand}>
      <Image src={siteConfig.brandLogo} alt="" width={38} height={38} />
      {siteConfig.name}
    </a>
  );
}

export function ProjectLink({
  children,
  booking = false,
  location = "page_cta",
  className = styles.button,
}: {
  children: ReactNode;
  booking?: boolean;
  location?: ClickLocation;
  className?: string;
}) {
  function track() {
    trackClick(booking ? "book_call_click" : "start_project_click", location);
  }
  return (
    <Link
      className={className}
      href={booking ? siteConfig.bookingUrl : "/contact"}
      target={booking ? "_blank" : undefined}
      rel={booking ? "noopener noreferrer" : undefined}
      onClick={track}
      onAuxClick={(event) => {
        if (event.button === 1) track();
      }}
    >
      {children} <ArrowUpRight aria-hidden size={18} />
    </Link>
  );
}

export function HomeHeader() {
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const desktop = matchMedia("(min-width: 941px)");
    const close = () => setOpen(false);
    function closeOutside(event: Event) {
      if (!header.current?.contains(event.target as Node)) close();
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        close();
        toggle.current?.focus();
      }
    }
    desktop.addEventListener("change", close);
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      desktop.removeEventListener("change", close);
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header ref={header} className={`${styles.wrap} ${styles.header}`}>
      <Brand />
      <div className={styles.actions}>
        <ProjectLink booking location="header">
          Book a call
        </ProjectLink>
        <button
          ref={toggle}
          className={styles.menu}
          type="button"
          aria-controls="home-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X aria-hidden size={22} /> : <Menu aria-hidden size={22} />}
        </button>
      </div>
      <nav
        id="home-nav"
        aria-label="Main"
        data-open={open}
        data-lenis-prevent={open ? "" : undefined}
        onClick={() => setOpen(false)}
      >
        {["Work", "Services", "Pricing", "About"].map((label) => (
          <a key={label} href={`#${label.toLowerCase()}`}>
            {label}
          </a>
        ))}
        <ProjectLink location="mobile_menu" className={styles.mobileStart}>
          Start a project
        </ProjectLink>
      </nav>
    </header>
  );
}
