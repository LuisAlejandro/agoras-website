"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { PUBLIC_FEATURE_BLOG } from "@/lib/features";
import { PYPI_URL, REFERENCE_URL, REPO_URL } from "@/lib/site";

type NavItem = {
  href: string;
  label: string;
  external?: boolean;
};

type HeaderProps = {
  /** Empty until the language switch from the i18n work is passed in. */
  languageSlot?: ReactNode;
};

function navItems(blog: boolean): NavItem[] {
  const items: NavItem[] = [
    { href: "/docs/", label: "Docs" },
    { href: "/docs/installation/", label: "Install" },
    { href: REFERENCE_URL, label: "API Reference", external: true },
    { href: "/changelog/", label: "Changelog" },
  ];

  if (blog) items.push({ href: "/blog/", label: "Blog" });

  items.push(
    { href: REPO_URL, label: "GitHub", external: true },
    { href: PYPI_URL, label: "PyPI", external: true }
  );

  return items;
}

function Item({
  item,
  onNavigate,
}: {
  item: NavItem;
  onNavigate?: () => void;
}) {
  if (item.external) {
    return (
      <a
        href={item.href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onNavigate}
      >
        {item.label}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }

  return (
    <Link href={item.href} onClick={onNavigate}>
      {item.label}
    </Link>
  );
}

export default function Header({ languageSlot = null }: HeaderProps) {
  const items = navItems(PUBLIC_FEATURE_BLOG);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggleRef.current?.focus();
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function closeMenu() {
    setOpen(false);
  }

  return (
    <header className="site-header">
      <div className="wrap header-bar">
        <Link href="/" className="brand" aria-label="Agoras, home">
          <img src="/assets/agoras/logo.svg" alt="" width={32} height={32} />
          <span>agoras</span>
        </Link>
        <button
          ref={toggleRef}
          type="button"
          className={open ? "nav-toggle is-open" : "nav-toggle"}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((value) => !value)}
        >
          <span />
          <span />
          <span />
        </button>
        <nav className="nav-links" aria-label="Primary">
          {items.map((item) => (
            <Item key={item.href} item={item} />
          ))}
          {languageSlot ? (
            <div className="nav-locale">{languageSlot}</div>
          ) : null}
        </nav>
      </div>
      <nav
        id="mobile-menu"
        className={open ? "mobile-menu is-open" : "mobile-menu"}
        aria-label="Primary"
        hidden={!open}
      >
        {items.map((item) => (
          <Item key={item.href} item={item} onNavigate={closeMenu} />
        ))}
        {languageSlot ? <div className="nav-locale">{languageSlot}</div> : null}
      </nav>
    </header>
  );
}
