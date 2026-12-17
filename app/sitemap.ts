import type { MetadataRoute } from "next";
import { canonicalUrl } from "@/lib/metadata";
import {
  languageAlternates,
  otherLocale,
  type Locale,
} from "@/lib/i18n/locale";
import { source } from "@/lib/source";

export const dynamic = "force-static";

/**
 * A docs page's modification time, when the checkout can answer for it.
 *
 * Fumadocs resolves the value from Git history, so a shallow clone, a fresh
 * checkout or an uncommitted file has none. A sitemap date is a claim, and
 * guessing it from the build clock would tell crawlers every page changed on
 * deploy, so the field is dropped rather than filled in.
 */
function gitLastModified(data: object): Date | undefined {
  const value = "lastModified" in data ? data.lastModified : undefined;

  return value instanceof Date && !Number.isNaN(value.getTime())
    ? value
    : undefined;
}

function docsLocale(url: string): Locale {
  return url === "/es/docs" || url.startsWith("/es/docs/") ? "es" : "en";
}

export default function sitemap(): MetadataRoute.Sitemap {
  const homeAlternates = {
    languages: languageAlternates({
      en: canonicalUrl("/"),
      es: canonicalUrl("/es/"),
    }),
  };
  const changelogAlternates = {
    languages: languageAlternates({
      en: canonicalUrl("/changelog/"),
      es: canonicalUrl("/es/changelog/"),
    }),
  };

  const docsPages = [...source.getPages("en"), ...source.getPages("es")];

  return [
    // The marketing entries carry no `lastModified`: neither has a
    // content-derived modification time, and the build clock is not one.
    {
      url: canonicalUrl("/"),
      changeFrequency: "weekly",
      priority: 1,
      alternates: homeAlternates,
    },
    {
      url: canonicalUrl("/es/"),
      changeFrequency: "weekly",
      priority: 1,
      alternates: homeAlternates,
    },
    {
      url: canonicalUrl("/changelog/"),
      changeFrequency: "weekly",
      priority: 0.8,
      alternates: changelogAlternates,
    },
    {
      url: canonicalUrl("/es/changelog/"),
      changeFrequency: "weekly",
      priority: 0.8,
      alternates: changelogAlternates,
    },
    ...docsPages.map((page) => {
      const lastModified = gitLastModified(page.data);
      const locale = docsLocale(page.url);
      const counterpart = source.getPage(page.slugs, otherLocale(locale));
      const enUrl = locale === "en" ? page.url : counterpart?.url;
      const esUrl = locale === "es" ? page.url : counterpart?.url;

      return {
        url: canonicalUrl(page.url),
        ...(lastModified ? { lastModified } : {}),
        changeFrequency: "monthly" as const,
        priority:
          page.url === "/docs" ||
          page.url === "/docs/" ||
          page.url === "/es/docs" ||
          page.url === "/es/docs/"
            ? 0.9
            : 0.7,
        ...(enUrl && esUrl
          ? {
              alternates: {
                languages: languageAlternates({
                  en: canonicalUrl(enUrl),
                  es: canonicalUrl(esUrl),
                }),
              },
            }
          : {}),
      };
    }),
  ];
}
