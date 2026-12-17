import type { AgorasRelease } from "./agoras-release.ts";
import type { PublicPost, PublicPostSummary } from "./blog/types.ts";
import { FACTS } from "./i18n/facts.ts";
import { DEFAULT_LOCALE, homeHref, type Locale } from "./i18n/locale.ts";
import { MARKETING, type FaqItem } from "./i18n/marketing.ts";
import { canonicalUrl, SOCIAL_IMAGE_PATH } from "./metadata.ts";
import {
  APP_NAME,
  DISCORD_URL,
  DOWNLOAD_URL,
  PYPI_URL,
  RELEASES_URL,
  REPO_URL,
  SITE_DESCRIPTION,
  SITE_URL,
} from "./site.ts";

const ORGANIZATION_ID = `${SITE_URL}/#Organization`;
const WEBSITE_ID = `${SITE_URL}/#WebSite`;
const APP_ID = `${SITE_URL}/#SoftwareApplication`;
const BLOG_ID = `${SITE_URL}/#Blog`;
const BLOG_DESCRIPTION = "Release notes and writing from the Agoras project.";

const AUTHOR_NAME = "Luis Alejandro Martínez Faneyth";
const GPL_URL = "https://www.gnu.org/licenses/gpl-3.0.html";

export type BreadcrumbItem = {
  name: string;
  url: string;
};

export type SchemaListItem = {
  name: string;
  url: string;
};

function organization(locale: Locale) {
  return {
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: APP_NAME,
    url: `${SITE_URL}/`,
    description:
      locale === DEFAULT_LOCALE
        ? SITE_DESCRIPTION
        : FACTS[locale].siteDescription,
    logo: {
      "@type": "ImageObject",
      "@id": `${SITE_URL}/#logo`,
      url: `${SITE_URL}/assets/agoras/logo.png`,
      width: 1024,
      height: 1024,
    },
    founder: {
      "@type": "Person",
      name: AUTHOR_NAME,
    },
    sameAs: [REPO_URL, PYPI_URL, DISCORD_URL],
  };
}

function website(locale: Locale) {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: `${SITE_URL}${homeHref(locale)}`,
    name: APP_NAME,
    description: FACTS[locale].siteDescription,
    inLanguage: locale,
    publisher: { "@id": ORGANIZATION_ID },
  };
}

function softwareApplication(release: AgorasRelease | null, locale: Locale) {
  const downloadUrl = DOWNLOAD_URL || RELEASES_URL;

  return {
    "@type": "SoftwareApplication",
    "@id": APP_ID,
    name: APP_NAME,
    url: `${SITE_URL}${homeHref(locale)}`,
    description: FACTS[locale].siteDescription,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Cross-platform (Linux, macOS, Windows)",
    // Omitted when the release lookup failed, so no version is claimed.
    ...(release ? { softwareVersion: release.version } : {}),
    isAccessibleForFree: true,
    license: GPL_URL,
    codeRepository: REPO_URL,
    downloadUrl,
    sameAs: [REPO_URL, PYPI_URL],
    publisher: { "@id": ORGANIZATION_ID },
    offers: {
      "@type": "Offer",
      price: "0",
      currency: "USD",
      url: downloadUrl,
    },
    image: {
      "@type": "ImageObject",
      url: `${SITE_URL}${SOCIAL_IMAGE_PATH}`,
      width: 1200,
      height: 630,
    },
  };
}

function faqPage(items: readonly FaqItem[], locale: Locale) {
  if (items.length === 0) return null;

  const url = `${SITE_URL}${homeHref(locale)}`;

  return {
    "@type": "FAQPage",
    "@id": `${url}#FAQPage`,
    url,
    inLanguage: locale,
    isPartOf: { "@id": WEBSITE_ID },
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

/**
 * Site-wide entity graph for one homepage, in its own language. One `<script>`
 * carries every node, including the FAQPage built from the same items the page
 * renders.
 */
export function buildSiteGraph(
  release: AgorasRelease | null = null,
  locale: Locale = DEFAULT_LOCALE
) {
  const faq = faqPage(MARKETING[locale].faq.items, locale);

  return {
    "@context": "https://schema.org",
    "@graph": [
      organization(locale),
      website(locale),
      softwareApplication(release, locale),
      ...(faq ? [faq] : []),
    ],
  };
}

/**
 * One docs page as an entity, tied to the site's `WebSite` node.
 *
 * No dates: a docs page has no trustworthy publication or modification time,
 * and a guessed one would outlive the text it claims to describe.
 */
export function buildWebPageSchema(page: {
  url: string;
  name: string;
  description?: string;
  locale?: Locale;
}) {
  const url = canonicalUrl(page.url);

  return {
    "@type": "WebPage",
    "@id": `${url}#WebPage`,
    url,
    name: page.name,
    ...(page.description ? { description: page.description } : {}),
    inLanguage: page.locale ?? DEFAULT_LOCALE,
    isPartOf: { "@id": WEBSITE_ID },
  };
}

/** A breadcrumb trail for one docs page. */
export function buildBreadcrumbList(items: readonly BreadcrumbItem[]) {
  if (items.length === 0) return null;

  const last = items[items.length - 1];
  const idBase = canonicalUrl(last.url);

  return {
    "@type": "BreadcrumbList",
    "@id": `${idBase}#BreadcrumbList`,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: canonicalUrl(item.url),
    })),
  };
}

/** One docs page as a `@graph` of its WebPage and BreadcrumbList nodes. */
export function buildDocsPageSchema(page: {
  url: string;
  name: string;
  description?: string;
  breadcrumbs: readonly BreadcrumbItem[];
  locale?: Locale;
}) {
  const breadcrumb = buildBreadcrumbList(page.breadcrumbs);

  return {
    "@context": "https://schema.org",
    "@graph": [
      buildWebPageSchema({
        url: page.url,
        name: page.name,
        description: page.description,
        locale: page.locale,
      }),
      ...(breadcrumb ? [breadcrumb] : []),
    ],
  };
}

/**
 * The changelog listing as a `CollectionPage`, with the releases it shows as
 * an item list. Only releases the page actually renders are listed.
 */
export function buildCollectionPageSchema(page: {
  url: string;
  name: string;
  description?: string;
  items?: readonly SchemaListItem[];
  locale?: Locale;
}) {
  const url = canonicalUrl(page.url);
  const items = page.items ?? [];

  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#CollectionPage`,
    url,
    name: page.name,
    ...(page.description ? { description: page.description } : {}),
    inLanguage: page.locale ?? DEFAULT_LOCALE,
    isPartOf: { "@id": WEBSITE_ID },
    publisher: { "@id": ORGANIZATION_ID },
    ...(items.length > 0
      ? {
          mainEntity: {
            "@type": "ItemList",
            itemListElement: items.map((item, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: item.name,
              item: item.url,
            })),
          },
        }
      : {}),
  };
}

/**
 * The blog index as a `Blog` entity, listing the published posts it shows.
 * Only what a listing entry can state truthfully is carried; the body and the
 * modified time live on each post node instead.
 */
export function buildBlogSchema(posts: PublicPostSummary[]) {
  return {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": BLOG_ID,
    url: `${SITE_URL}/blog`,
    name: `${APP_NAME} blog`,
    description: BLOG_DESCRIPTION,
    inLanguage: "en",
    isPartOf: { "@id": WEBSITE_ID },
    publisher: { "@id": ORGANIZATION_ID },
    blogPost: posts.map((post) => ({
      "@type": "BlogPosting",
      "@id": `${blogPostUrl(post.slug)}#BlogPosting`,
      url: blogPostUrl(post.slug),
      headline: post.title,
      datePublished: post.createdAt,
    })),
  };
}

/**
 * One published post as a `BlogPosting`, attributed to the organization rather
 * than to a person the database does not record.
 */
export function buildBlogPostSchema(post: PublicPost) {
  const url = blogPostUrl(post.slug);

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#BlogPosting`,
    url,
    headline: post.title,
    ...(post.excerpt ? { description: post.excerpt } : {}),
    datePublished: post.createdAt,
    dateModified: post.updatedAt,
    author: { "@id": ORGANIZATION_ID },
    publisher: { "@id": ORGANIZATION_ID },
    isPartOf: { "@id": BLOG_ID },
  };
}

/**
 * The post's FAQs as a `FAQPage`, or null when there are none to show.
 *
 * The page renders the same `post.faqs` list as a visible section, so the
 * structured data can never claim a question the reader cannot see. A post
 * without FAQs gets no node at all rather than an empty one.
 */
export function buildBlogPostFaqSchema(post: PublicPost) {
  if (post.faqs.length === 0) {
    return null;
  }

  const url = blogPostUrl(post.slug);

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${url}#FAQPage`,
    url,
    mainEntity: post.faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
    isPartOf: { "@id": `${url}#BlogPosting` },
  };
}

/** Trailing slash matches `trailingSlash: true` and the page's canonical. */
function blogPostUrl(slug: string): string {
  return `${SITE_URL}/blog/posts/${slug}/`;
}

/**
 * Serialize JSON-LD for an inline `<script>`. Escaping `<` keeps a stray
 * `</script>` inside any copy from closing the tag early.
 */
export function toJsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
