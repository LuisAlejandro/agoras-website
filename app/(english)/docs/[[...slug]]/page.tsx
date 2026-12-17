import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocsArticle, docsMetadata } from "@/app/components/docs-article";
import { JsonLdScript } from "@/app/components/json-ld-script";
import { docsParams, getDocsPage } from "@/lib/source";
import {
  buildDocsPageSchema,
  type BreadcrumbItem,
} from "@/lib/structured-data";

type DocsPage = NonNullable<ReturnType<typeof getDocsPage>>;

/**
 * Home → Docs → each resolvable ancestor section → the page itself.
 *
 * A section folder without an `index.mdx` has no page to link to, so it is
 * skipped rather than pointing a breadcrumb at a 404.
 */
function docsBreadcrumbs(page: DocsPage): BreadcrumbItem[] {
  const items: BreadcrumbItem[] = [{ name: "Home", url: "/" }];
  const root = getDocsPage(undefined);
  items.push({
    name: root?.data.title ?? "Documentation",
    url: "/docs/",
  });

  for (let depth = 1; depth <= page.slugs.length; depth += 1) {
    const ancestor = getDocsPage(page.slugs.slice(0, depth));
    if (ancestor) {
      items.push({ name: ancestor.data.title, url: ancestor.url });
    }
  }

  return items;
}

export default async function Page(props: PageProps<"/docs/[[...slug]]">) {
  const params = await props.params;
  const page = getDocsPage(params.slug);
  if (!page) notFound();

  return (
    <>
      <JsonLdScript
        data={buildDocsPageSchema({
          url: page.url,
          name: page.data.title,
          description: page.data.description,
          breadcrumbs: docsBreadcrumbs(page),
        })}
      />
      <DocsArticle slug={params.slug} />
    </>
  );
}

export function generateStaticParams() {
  return docsParams();
}

export async function generateMetadata(
  props: PageProps<"/docs/[[...slug]]">
): Promise<Metadata> {
  const params = await props.params;
  return docsMetadata(params.slug);
}
