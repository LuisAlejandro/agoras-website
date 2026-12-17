"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import LanguageSwitch from "@/app/components/language-switch";
import { PUBLIC_FEATURE_BLOG } from "@/lib/features";
import { DEFAULT_LOCALE, homeHref, type Locale } from "@/lib/i18n/locale";
import { UI } from "@/lib/i18n/ui";
import { PYPI_URL, REFERENCE_URL, REPO_URL } from "@/lib/site";

type NavItem = {
  href: string;
  label: string;
  external?: boolean;
};

type HeaderProps = {
  locale?: Locale;
  /** Explicit target locale URL when the page has a known counterpart. */
  languageHref?: string;
  /** Target-locale docs URLs, so docs links fall back rather than 404. */
  docsPaths?: readonly string[];
  /** Optional replacement for the default language control. */
  languageSlot?: ReactNode;
};

function navItems(locale: Locale, blog: boolean): NavItem[] {
  const copy = UI[locale].header;
  const home = homeHref(locale);
  const items: NavItem[] = [
    { href: `${home}docs/`, label: copy.docs },
    { href: `${home}docs/installation/`, label: copy.install },
    { href: REFERENCE_URL, label: copy.apiReference, external: true },
    { href: `${home}changelog/`, label: copy.changelog },
  ];

  if (blog && locale === DEFAULT_LOCALE) {
    items.push({ href: "/blog/", label: copy.blog });
  }

  items.push(
    { href: REPO_URL, label: copy.github, external: true },
    { href: PYPI_URL, label: copy.pypi, external: true }
  );

  return items;
}

function Item({
  item,
  externalNote,
  onNavigate,
}: {
  item: NavItem;
  externalNote: string;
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
        <span className="sr-only"> {externalNote}</span>
      </a>
    );
  }

  return (
    <Link href={item.href} onClick={onNavigate}>
      {item.label}
    </Link>
  );
}

export default function Header({
  locale = DEFAULT_LOCALE,
  languageHref,
  docsPaths,
  languageSlot,
}: HeaderProps) {
  const copy = UI[locale].header;
  const ui = UI[locale];
  const items = navItems(locale, PUBLIC_FEATURE_BLOG);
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

  const switchControl = languageSlot ?? (
    <LanguageSwitch
      locale={locale}
      href={languageHref}
      availablePaths={docsPaths}
    />
  );

  return (
    <header className="site-header">
      <div className="wrap header-bar">
        <Link
          href={homeHref(locale)}
          className="brand"
          aria-label={copy.homeAria}
        >
          <img src="/assets/agoras/logo.svg" alt="" width={32} height={32} />
          <span>agoras</span>
        </Link>
        <button
          ref={toggleRef}
          type="button"
          className={open ? "nav-toggle is-open" : "nav-toggle"}
          aria-label={open ? copy.menuClose : copy.menuOpen}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((value) => !value)}
        >
          <span />
          <span />
          <span />
        </button>
        <nav className="nav-links" aria-label={copy.navAria}>
          {items.map((item) => (
            <Item key={item.href} item={item} externalNote={ui.externalNote} />
          ))}
          <div className="nav-locale">{switchControl}</div>
        </nav>
      </div>
      <nav
        id="mobile-menu"
        className={open ? "mobile-menu is-open" : "mobile-menu"}
        aria-label={copy.navAria}
        hidden={!open}
      >
        {items.map((item) => (
          <Item
            key={item.href}
            item={item}
            externalNote={ui.externalNote}
            onNavigate={closeMenu}
          />
        ))}
        <div className="nav-locale">{switchControl}</div>
      </nav>
    </header>
  );
}
