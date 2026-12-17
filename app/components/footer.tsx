import type { ReactNode } from "react";
import Link from "next/link";
import LanguageSwitch from "@/app/components/language-switch";
import { DEFAULT_LOCALE, homeHref, type Locale } from "@/lib/i18n/locale";
import { UI } from "@/lib/i18n/ui";
import {
  CONTRIBUTING_URL,
  DISCORD_URL,
  LICENSE_URL,
  PYPI_URL,
  REFERENCE_URL,
  REPO_URL,
} from "@/lib/site";

function External({
  href,
  children,
  note,
}: {
  href: string;
  children: ReactNode;
  note: string;
}) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr-only"> {note}</span>
    </a>
  );
}

export default function Footer({
  locale = DEFAULT_LOCALE,
  languageHref,
}: {
  locale?: Locale;
  languageHref?: string;
}) {
  const copy = UI[locale].footer;
  const note = UI[locale].externalNote;
  const home = homeHref(locale);

  return (
    <footer className="site-footer">
      <div className="wrap footer-row">
        <div className="footer-brand">
          <p>
            {copy.licenseBefore}
            <a href={LICENSE_URL} target="_blank" rel="noopener noreferrer">
              {copy.licenseLink}
              <span className="sr-only"> {note}</span>
            </a>
          </p>
          <p>{copy.maintainer}</p>
        </div>
        <nav className="footer-nav" aria-label={copy.navAria}>
          <Link href={`${home}docs/`}>{copy.docs}</Link>
          <Link href={`${home}changelog/`}>{copy.changelog}</Link>
          <External href={REFERENCE_URL} note={note}>
            {copy.apiReference}
          </External>
          <External href={REPO_URL} note={note}>
            {copy.github}
          </External>
          <External href={PYPI_URL} note={note}>
            {copy.pypi}
          </External>
          <External href={DISCORD_URL} note={note}>
            {copy.discord}
          </External>
          <External href={CONTRIBUTING_URL} note={note}>
            {copy.contributing}
          </External>
          <LanguageSwitch locale={locale} href={languageHref} />
        </nav>
      </div>
    </footer>
  );
}
