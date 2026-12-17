import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/locale";
import { source } from "@/lib/source";
import { APP_NAME, SITE_URL } from "@/lib/site";

/**
 * The whole documentation corpus as one document, in one language.
 *
 * The pages come from the locale-aware loader, so a Spanish corpus can only
 * contain Spanish pages. The optional blog is English-only and joins the
 * English corpus when the blog module is present.
 */
export async function buildLlmsFull(
  locale: Locale = DEFAULT_LOCALE
): Promise<string> {
  // `getText("processed")` is async; the whole corpus is awaited in parallel
  // so a page never renders as `[object Promise]`.
  const docsCorpus = (
    await Promise.all(
      source
        .getPages(locale)
        .map(async (page) =>
          [
            `# ${page.data.title}`,
            `${locale === "es" ? "URL canónica" : "Canonical URL"}: ${SITE_URL}${page.url}`,
            await page.data.getText("processed"),
          ].join("\n\n")
        )
    )
  ).join("\n\n");

  const heading =
    locale === "es"
      ? `# ${APP_NAME} — Documentación completa\n\nSitio canónico: ${SITE_URL}/es/`
      : `# ${APP_NAME} — Full Documentation\n\nCanonical site: ${SITE_URL}/`;

  return [heading, docsCorpus].filter(Boolean).join("\n\n");
}
