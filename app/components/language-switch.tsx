"use client";

import { usePathname } from "next/navigation";
import {
  counterpartHref,
  homeHref,
  otherLocale,
  type Locale,
} from "@/lib/i18n/locale";
import { UI } from "@/lib/i18n/ui";

/**
 * The switch to the other published language.
 *
 * `href` can be supplied by the caller when the target is known (the landing
 * page, the changelog, a status page). Without it, the current path is mapped
 * to the other locale. Docs pages pass `availablePaths` — the target locale's
 * published docs URLs — so a page without a Spanish translation falls back to
 * the Spanish docs hub instead of advertising a 404.
 */
export default function LanguageSwitch({
  locale,
  href,
  availablePaths,
}: {
  locale: Locale;
  href?: string;
  availablePaths?: readonly string[];
}) {
  const pathname = usePathname() ?? "/";
  const copy = UI[locale].languageSwitch;
  const target = otherLocale(locale);
  const destination = resolveHref(href, pathname, locale, availablePaths ?? []);

  return (
    <a
      href={destination}
      hrefLang={target}
      lang={target}
      className="lang-switch"
      aria-label={copy.ariaLabel}
    >
      {copy.label}
    </a>
  );
}

function withTrailingSlash(path: string): string {
  if (!path || path === "/") return "/";
  return path.endsWith("/") ? path : `${path}/`;
}

function isDocsPath(path: string): boolean {
  return (
    path === "/docs" ||
    path.startsWith("/docs/") ||
    path === "/es/docs" ||
    path.startsWith("/es/docs/")
  );
}

function resolveHref(
  explicit: string | undefined,
  pathname: string,
  locale: Locale,
  availablePaths: readonly string[]
): string {
  if (explicit) return explicit;

  const path = withTrailingSlash(pathname);

  if (isDocsPath(path)) {
    const candidate = withTrailingSlash(counterpartHref(path, locale));
    const target = otherLocale(locale);

    if (target === "en") {
      return availablePaths.length === 0 || availablePaths.includes(candidate)
        ? candidate
        : "/docs/";
    }

    return availablePaths.includes(candidate) ? candidate : homedocHref(target);
  }

  if (path === "/" || path === "/es/") return homeHref(otherLocale(locale));
  if (path === "/changelog/" || path === "/es/changelog/") {
    return counterpartHref(path, locale);
  }

  return counterpartHref(path, locale);
}

function homedocHref(locale: Locale): string {
  return `${homeHref(locale)}docs/`;
}
