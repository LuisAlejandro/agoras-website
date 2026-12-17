/** Site-wide social metadata, declared once and shared by every page. */
import type { Metadata } from "next";
import { FACTS } from "@/lib/i18n/facts";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/locale";
import { APP_NAME, SITE_URL } from "@/lib/site";

type OpenGraph = NonNullable<Metadata["openGraph"]>;
type Twitter = NonNullable<Metadata["twitter"]>;
type TwitterLargeImageCard = Extract<Twitter, { card: "summary_large_image" }>;

/** The one place the social preview image path is written down. */
export const SOCIAL_IMAGE_PATH = "/assets/agoras/og-card.png";

const SOCIAL_IMAGE = {
  url: SOCIAL_IMAGE_PATH,
  width: 1200,
  height: 630,
} as const;

const SOCIAL_IMAGE_LOCALES: Record<Locale, string> = {
  en: "en_US",
  es: "es_ES",
};

/** The URL relative metadata URLs resolve against. */
export const METADATA_BASE = new URL(SITE_URL);

/**
 * Next replaces a nested `openGraph` object instead of merging it, so a page
 * that returns its own `openGraph` drops these inherited fields. Spread them
 * back in and override only title, description, url and type.
 */
export function socialOpenGraph(locale: Locale = DEFAULT_LOCALE) {
  return {
    siteName: APP_NAME,
    locale: SOCIAL_IMAGE_LOCALES[locale],
    images: [{ ...SOCIAL_IMAGE, alt: FACTS[locale].socialImageAlt }],
  } satisfies Pick<OpenGraph, "siteName" | "locale" | "images">;
}

/** The same replacement applies to `twitter`; its card needs the image. */
export const SOCIAL_TWITTER: TwitterLargeImageCard = {
  card: "summary_large_image",
  images: [SOCIAL_IMAGE_PATH],
};

/**
 * A site path with a leading and trailing slash. Matches `trailingSlash: true`
 * and the canonical URL every page emits.
 */
export function canonicalPath(path: string): string {
  if (!path || path === "/") return "/";
  const withLeading = path.startsWith("/") ? path : `/${path}`;
  return withLeading.endsWith("/") ? withLeading : `${withLeading}/`;
}

/** Absolute canonical URL for a site path, with a trailing slash. */
export function canonicalUrl(path: string): string {
  return `${SITE_URL}${canonicalPath(path)}`;
}
