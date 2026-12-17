import { docs } from "@/.source/server";
import { loader } from "fumadocs-core/source";

/**
 * Every page under `/docs`, in sidebar order, read from `content/docs`.
 *
 * English only. Locale-aware loading arrives with i18n; until then the loader
 * is the one walk of the content tree for rendering, navigation, and search.
 */
export const source = loader({
  baseUrl: "/docs",
  source: docs.toFumadocsSource(),
});

/**
 * What a discovery surface needs to know about one docs page.
 *
 * `slugs` is the path below `/docs`.
 */
type DocsEntry = {
  url: string;
  title: string;
  description: string;
  slugs: string[];
};

/** The published pages, in `meta.json` sidebar order. */
export function docsInventory(): DocsEntry[] {
  return source.getPages().map((page) => ({
    url: page.url,
    title: page.data.title,
    description: page.data.description ?? "",
    slugs: page.slugs,
  }));
}

/** `generateStaticParams` for the docs route tree. */
export function docsParams(): { slug: string[] }[] {
  return source.getPages().map((page) => ({ slug: page.slugs }));
}

/** The `[[...slug]]` params for one English page. */
export function getDocsPage(slugs: string[] | undefined) {
  return source.getPage(slugs);
}
