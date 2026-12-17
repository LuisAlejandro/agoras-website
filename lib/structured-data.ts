import type { AgorasRelease } from "@/lib/agoras-release";
import { FAQ_ITEMS, type FaqItem } from "@/lib/faq";
import { canonicalUrl, SOCIAL_IMAGE_PATH } from "@/lib/metadata";
import {
  APP_NAME,
  DISCORD_URL,
  DOWNLOAD_URL,
  PYPI_URL,
  RELEASES_URL,
  REPO_URL,
  SITE_DESCRIPTION,
  SITE_URL,
} from "@/lib/site";

const ORGANIZATION_ID = `${SITE_URL}/#Organization`;
const WEBSITE_ID = `${SITE_URL}/#WebSite`;
const APP_ID = `${SITE_URL}/#SoftwareApplication`;
const FAQ_ID = `${SITE_URL}/#FAQPage`;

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

function organization() {
  return {
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: APP_NAME,
    url: `${SITE_URL}/`,
    description: SITE_DESCRIPTION,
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

function website() {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: `${SITE_URL}/`,
    name: APP_NAME,
    description: SITE_DESCRIPTION,
    inLanguage: "en",
    publisher: { "@id": ORGANIZATION_ID },
  };
}

function softwareApplication(release: AgorasRelease | null) {
  const downloadUrl = DOWNLOAD_URL || RELEASES_URL;

  return {
    "@type": "SoftwareApplication",
    "@id": APP_ID,
    name: APP_NAME,
    url: `${SITE_URL}/`,
    description: SITE_DESCRIPTION,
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
      priceCurrency: "USD",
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

function faqPage(items: readonly FaqItem[]) {
  if (items.length === 0) return null;

  return {
    "@type": "FAQPage",
    "@id": FAQ_ID,
    url: `${SITE_URL}/`,
    inLanguage: "en",
    isPartOf: { "@id": WEBSITE_ID },
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

/**
 * Site-wide entity graph for the homepage. One `<script>` carries every node,
 * including the FAQPage built from the same `FAQ_ITEMS` the page renders.
 */
export function buildSiteGraph(release: AgorasRelease | null = null) {
  const faq = faqPage(FAQ_ITEMS);

  return {
    "@context": "https://schema.org",
    "@graph": [
      organization(),
      website(),
      softwareApplication(release),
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
}) {
  const url = canonicalUrl(page.url);

  return {
    "@type": "WebPage",
    "@id": `${url}#WebPage`,
    url,
    name: page.name,
    ...(page.description ? { description: page.description } : {}),
    inLanguage: "en",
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
}) {
  const breadcrumb = buildBreadcrumbList(page.breadcrumbs);

  return {
    "@context": "https://schema.org",
    "@graph": [
      buildWebPageSchema({
        url: page.url,
        name: page.name,
        description: page.description,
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
    inLanguage: "en",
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
 * Serialize JSON-LD for an inline `<script>`. Escaping `<` keeps a stray
 * `</script>` inside any copy from closing the tag early.
 */
export function toJsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
