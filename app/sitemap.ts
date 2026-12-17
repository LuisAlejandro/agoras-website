import type { MetadataRoute } from "next";
import { FEATURE_BLOG } from "@/lib/features";
import { logError } from "@/lib/logger";
import { canonicalUrl } from "@/lib/metadata";
import { SITE_URL } from "@/lib/site";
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

/**
 * Blog entries, or nothing when the blog is off.
 *
 * A database that is unreachable at build time costs the blog its sitemap
 * entries; it does not fail the build and drop the docs pages that do not
 * depend on it. Publishing revalidates /sitemap.xml, so entries appear as soon
 * as the next render succeeds.
 */
async function blogEntries(): Promise<MetadataRoute.Sitemap> {
  if (!FEATURE_BLOG) {
    return [];
  }

  try {
    const { listPublishedPosts } = await import("@/lib/blog");
    const posts = await listPublishedPosts();
    const categories = new Set(
      posts
        .map((post) => post.category)
        .filter((category): category is string => Boolean(category))
    );

    return [
      {
        url: `${SITE_URL}/blog/`,
        lastModified: posts[0] ? new Date(posts[0].updatedAt) : undefined,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      },
      ...posts.map((post) => ({
        url: `${SITE_URL}/blog/posts/${post.slug}/`,
        lastModified: new Date(post.updatedAt),
        changeFrequency: "monthly" as const,
        priority: 0.6,
      })),
      ...[...categories].map((category) => ({
        url: `${SITE_URL}/blog/category/${encodeURIComponent(category)}/`,
        changeFrequency: "monthly" as const,
        priority: 0.5,
      })),
    ];
  } catch (error) {
    logError("sitemap-blog-entries", error);
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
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
    ...(await blogEntries()),
  ];
}
