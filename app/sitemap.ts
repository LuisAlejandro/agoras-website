import type { MetadataRoute } from "next";
import { canonicalUrl } from "@/lib/metadata";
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

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    // The marketing entries carry no `lastModified`: neither has a
    // content-derived modification time, and the build clock is not one.
    {
      url: canonicalUrl("/"),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: canonicalUrl("/changelog/"),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...source.getPages().map((page) => {
      const lastModified = gitLastModified(page.data);

      return {
        url: canonicalUrl(page.url),
        ...(lastModified ? { lastModified } : {}),
        changeFrequency: "monthly" as const,
        priority: page.url === "/docs" || page.url === "/docs/" ? 0.9 : 0.7,
      };
    }),
  ];
}
