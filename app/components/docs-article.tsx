import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
} from "fumadocs-ui/layouts/docs/page";
import { createRelativeLink } from "fumadocs-ui/mdx";
import { getMDXComponents } from "@/lib/mdx";
import { getDocsPage, source } from "@/lib/source";

/**
 * One English docs page.
 *
 * Locale selection arrives with i18n. Until then every `/docs` URL reads the
 * single content tree.
 */
export function DocsArticle({ slug }: { slug: string[] | undefined }) {
  const page = getDocsPage(slug);
  if (!page) notFound();

  const MDX = page.data.body;

  return (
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
  );
}

/** The metadata for one docs page. The root layout adds the site-name suffix. */
export function docsMetadata(slug: string[] | undefined): Metadata {
  const page = getDocsPage(slug);
  if (!page) notFound();

  return {
    title: page.data.title,
    description: page.data.description,
    alternates: {
      canonical: page.url.replace(/\/?$/, "/"),
    },
  };
}
