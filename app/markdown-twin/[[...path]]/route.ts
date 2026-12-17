import { logError } from "@/lib/logger";
import { resolveMarkdownTwin } from "@/lib/markdown/resolve-twin";
import {
  NEGOTIATED_TWIN_HEADERS,
  NEGOTIATED_TWIN_REQUEST_HEADER,
  TWIN_HEADERS,
} from "@/lib/markdown/twin-headers";
import { docsInventory } from "@/lib/source";
import { DEFAULT_LOCALE, LOCALES } from "@/lib/i18n/locale";

/**
 * The pages whose Markdown twin is known at build time: the homepage and every
 * docs page, in sidebar order, in each language.
 */
export async function generateStaticParams() {
  const published = LOCALES.filter((locale) => locale !== DEFAULT_LOCALE);
  const paths: Array<{ path: string[] }> = [
    { path: [] },
    ...published.map((locale) => ({ path: [locale] })),
    ...docsInventory(DEFAULT_LOCALE).map((entry) => ({
      path: ["docs", ...entry.slugs],
    })),
    ...published.flatMap((locale) =>
      docsInventory(locale).map((entry) => ({
        path: [locale, "docs", ...entry.slugs],
      }))
    ),
  ];

  return paths;
}

/**
 * One route for every Markdown twin.
 *
 * A path this site does not publish as Markdown is a 404 rather than an empty
 * document, so a client can tell a missing twin from a short one.
 */
export async function GET(
  request: Request,
  { params }: RouteContext<"/markdown-twin/[[...path]]">
) {
  const { path } = await params;

  let twin: Awaited<ReturnType<typeof resolveMarkdownTwin>>;
  try {
    twin = await resolveMarkdownTwin(path ?? []);
  } catch (error) {
    logError("markdown-twin", error, { path });
    return new Response("Markdown temporarily unavailable\n", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  if (!twin) {
    return new Response("Not found\n", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const headers =
    request.headers.get(NEGOTIATED_TWIN_REQUEST_HEADER) === "1"
      ? NEGOTIATED_TWIN_HEADERS
      : TWIN_HEADERS;
  return new Response(twin.markdown, { headers });
}
