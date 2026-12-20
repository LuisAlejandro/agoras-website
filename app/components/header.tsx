import type { ReactNode } from "react";
import Link from "next/link";
import LanguageSwitch from "@/app/components/language-switch";
import { PUBLIC_FEATURE_BLOG } from "@/lib/features";
import { DEFAULT_LOCALE, homeHref, type Locale } from "@/lib/i18n/locale";
import { MARKETING } from "@/lib/i18n/marketing";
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
  /** Display version for the top strip, when the page knows it. */
  releaseTag?: string | null;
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

function Item({ item, externalNote }: { item: NavItem; externalNote: string }) {
  if (item.external) {
    return (
      <a href={item.href} target="_blank" rel="noopener noreferrer">
        {item.label}
        <span className="sr-only"> {externalNote}</span>
      </a>
    );
  }

  return <Link href={item.href}>{item.label}</Link>;
}

export default function Header({
  locale = DEFAULT_LOCALE,
  languageHref,
  docsPaths,
  languageSlot,
  releaseTag,
}: HeaderProps) {
  const header = UI[locale].header;
  const ui = UI[locale];
  const hero = MARKETING[locale].hero;
  const items = navItems(locale, PUBLIC_FEATURE_BLOG);
  const home = homeHref(locale);
  const switchControl = languageSlot ?? (
    <LanguageSwitch
      locale={locale}
      href={languageHref}
      availablePaths={docsPaths}
    />
  );

  return (
    <header className="ed-header">
      <div className="ed-wrap">
        <div className="ed-strip ed-cap">
          <span>Agoras — {hero.stripLabel}</span>
          <span>
            Python 3.10+ · GPL-3.0{releaseTag ? ` · ${releaseTag}` : ""}
          </span>
          {switchControl}
        </div>
      </div>
      <div className="ed-wrap ed-mast">
        <div className="side">{hero.mastheadLeft}</div>
        <Link href={home} className="logo" aria-label={header.homeAria}>
          Agoras<i>.</i>
        </Link>
        <div className="side">{hero.mastheadRight}</div>
      </div>
      <nav className="ed-nav" aria-label={header.navAria}>
        <div className="ed-wrap in">
          {items.map((item) => (
            <Item key={item.href} item={item} externalNote={ui.externalNote} />
          ))}
        </div>
      </nav>
    </header>
  );
}
