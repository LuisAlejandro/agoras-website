import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
} from "fumadocs-ui/layouts/docs/page";
import { createRelativeLink } from "fumadocs-ui/mdx";
import { JsonLdScript } from "@/app/components/json-ld-script";
import { canonicalPath, SOCIAL_TWITTER, socialOpenGraph } from "@/lib/metadata";
import { getMDXComponents } from "@/lib/mdx";
import { APP_NAME } from "@/lib/site";
import { getDocsPage, source } from "@/lib/source";
import {
  homeHref,
  languageAlternates,
  otherLocale,
  type Locale,
} from "@/lib/i18n/locale";
import { UI } from "@/lib/i18n/ui";
import {
  buildDocsPageSchema,
  type BreadcrumbItem,
} from "@/lib/structured-data";

type DocsPageType = NonNullable<ReturnType<typeof getDocsPage>>;

/**
 * Home → Docs → each resolvable ancestor section → the page itself.
 *
 * A section folder without an `index.mdx` has no page to link to, so it is
 * skipped rather than pointing a breadcrumb at a 404.
 */
function docsBreadcrumbs(page: DocsPageType, locale: Locale): BreadcrumbItem[] {
  const copy = UI[locale].docs;
  const home = homeHref(locale);
  const items: BreadcrumbItem[] = [{ name: copy.home, url: home }];
  const root = getDocsPage(undefined, locale);
  items.push({
    name: root?.data.title ?? copy.documentation,
    url: `${home}docs/`,
  });

  for (let depth = 1; depth <= page.slugs.length; depth += 1) {
    const ancestor = getDocsPage(page.slugs.slice(0, depth), locale);
    if (ancestor) {
      items.push({ name: ancestor.data.title, url: ancestor.url });
    }
  }

  return items;
}

/**
 * One docs page body, in the language of the route tree that renders it.
 *
 * `locale` also selects the page in the loader, so a Spanish URL can only ever
 * reach Spanish content: the loader has no fallback to English.
 */
export function DocsArticle({
  slug,
  locale,
}: {
  slug: string[] | undefined;
  locale: Locale;
}) {
  const page = getDocsPage(slug, locale);
  if (!page) notFound();

  const MDX = page.data.body;

  return (
    <>
      <JsonLdScript
        data={buildDocsPageSchema({
          url: page.url,
          name: page.data.title,
          description: page.data.description,
          breadcrumbs: docsBreadcrumbs(page, locale),
          locale,
        })}
      />
      <DocsPage toc={page.data.toc} full={page.data.full}>
        <DocsTitle>{page.data.title}</DocsTitle>
        <DocsDescription>{page.data.description}</DocsDescription>
        <DocsBody>
          <MDX
            components={getMDXComponents({
              // Lets a page link to another page with its relative file path.
              a: createRelativeLink(source, page),
            })}
          />
        </DocsBody>
      </DocsPage>
    </>
  );
}

/** The metadata for one docs page, in its own language. */
export function docsMetadata(
  slug: string[] | undefined,
  locale: Locale
): Metadata {
  const page = getDocsPage(slug, locale);
  if (!page) notFound();

  const title = page.data.title;
  const fullTitle = `${title} — ${APP_NAME}`;
  const canonical = canonicalPath(page.url);

  // Only a page that exists in both locales advertises the other one. The
  // remaining docs get translated in a later batch; until then a reverse
  // hreflang would point at a 404.
  const counterpart = getDocsPage(page.slugs, otherLocale(locale));
  const enUrl =
    locale === "en"
      ? canonical
      : counterpart
        ? canonicalPath(counterpart.url)
        : undefined;
  const esUrl =
    locale === "es"
      ? canonical
      : counterpart
        ? canonicalPath(counterpart.url)
        : undefined;

  return {
    title,
    description: page.data.description,
    alternates: {
      canonical,
      ...(enUrl && esUrl
        ? { languages: languageAlternates({ en: enUrl, es: esUrl }) }
        : {}),
    },
    openGraph: {
      ...socialOpenGraph(locale),
      title: fullTitle,
      description: page.data.description,
      url: canonical,
      type: "article",
    },
    twitter: {
      ...SOCIAL_TWITTER,
      title: fullTitle,
      description: page.data.description,
    },
  };
}
