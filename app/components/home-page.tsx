import { Fragment } from "react";
import Link from "next/link";
import Faq from "@/app/components/faq";
import Footer from "@/app/components/footer";
import Header from "@/app/components/header";
import InstallBlocks from "@/app/components/install-blocks";
import { JsonLdScript } from "@/app/components/json-ld-script";
import { getLatestRelease } from "@/lib/agoras-release";
import { homeHref, otherLocale, type Locale } from "@/lib/i18n/locale";
import { MARKETING } from "@/lib/i18n/marketing";
import { UI } from "@/lib/i18n/ui";
import { hasDocsPage } from "@/lib/source";
import { ACTIONS_REPO_URL, PLATFORMS } from "@/lib/site";
import { buildSiteGraph } from "@/lib/structured-data";

type CodeLine = {
  text: string;
  kind?: "comment" | "prompt";
};

function CodeBlock({ lines }: { lines: readonly CodeLine[] }) {
  return (
    <pre className="code-block">
      <code>
        {lines.map((line, index) => (
          <Fragment key={`${index}-${line.text}`}>
            {index > 0 ? "\n" : null}
            {line.kind === "prompt" ? (
              <span className="token-prompt">$ </span>
            ) : null}
            <span
              className={line.kind === "comment" ? "token-comment" : undefined}
            >
              {line.text}
            </span>
          </Fragment>
        ))}
      </code>
    </pre>
  );
}

function authorizeLines(locale: Locale): readonly CodeLine[] {
  const copy = MARKETING[locale].snippets;
  return [
    { text: copy.authorizeOnce, kind: "comment" },
    { text: "agoras x authorize \\" },
    { text: '  --consumer-key "$CONSUMER_KEY" \\' },
    { text: '  --consumer-secret "$CONSUMER_SECRET"' },
    { text: "" },
    { text: copy.asOften, kind: "comment" },
    { text: 'agoras x post --text "Hello World"' },
    { text: "agoras facebook video --video-url clip.mp4 \\" },
    { text: '  --video-title "My Video"' },
  ];
}

const CONTENT_LINES: readonly CodeLine[] = [
  { text: "# post.yaml", kind: "comment" },
  { text: "text: Hello World" },
  { text: "media:" },
  { text: "  - url: https://example.com/image.png" },
  { text: "" },
  { text: "agoras x post --content post.yaml", kind: "prompt" },
];

const PACKAGE_LINES: readonly CodeLine[] = [
  { text: "agoras (CLI)" },
  { text: "└── agoras-platforms" },
  { text: "    └── agoras-core" },
  { text: "        ├── agoras-media" },
  { text: "        └── agoras-common" },
];

/** A docs URL in `locale`, falling back to the locale's docs hub. */
function docsHref(slugs: string[], locale: Locale): string {
  const home = homeHref(locale);
  if (locale === "en" || hasDocsPage(slugs, locale)) {
    const suffix = slugs.length > 0 ? `${slugs.join("/")}/` : "";
    return `${home}docs/${suffix}`;
  }
  return `${home}docs/`;
}

export default async function HomePage({ locale }: { locale: Locale }) {
  const copy = MARKETING[locale];
  const ui = UI[locale];
  const latest = await getLatestRelease();
  const home = homeHref(locale);
  const languageHref = homeHref(otherLocale(locale));

  return (
    <>
      <JsonLdScript data={buildSiteGraph(latest, locale)} />
      <a className="skip-link" href="#content">
        {ui.skipLink}
      </a>
      <Header locale={locale} languageHref={languageHref} />
      <main id="content" tabIndex={-1}>
        <div className="hero">
          <div className="wrap">
            <h1>
              {copy.hero.heading.before}
              <em>{copy.hero.heading.emphasis}</em>
              {copy.hero.heading.after}
            </h1>
            <p className="lede">{copy.hero.lede}</p>
            {latest ? (
              <p className="version-pill">
                <Link href={`${home}changelog/`}>
                  {copy.hero.latestRelease}{" "}
                  <span className="version-pill-version">{latest.version}</span>
                </Link>
              </p>
            ) : null}
            <InstallBlocks locale={locale} />
            <div className="actions">
              <Link
                className="btn btn-primary"
                href={docsHref(["installation"], locale)}
              >
                {copy.hero.getStarted}
              </Link>
              <Link className="btn btn-ghost" href={docsHref([], locale)}>
                {copy.hero.readDocs}
              </Link>
            </div>
          </div>
        </div>

        <section
          className="section"
          id="networks"
          aria-labelledby="networks-heading"
        >
          <div className="wrap">
            <h2 id="networks-heading">{copy.networks.heading}</h2>
            <p className="section-note">{copy.networks.note}</p>
            <ul className="platforms">
              {PLATFORMS.map((platform) => (
                <li key={platform.id}>
                  <Link href={docsHref([platform.id], locale)}>
                    {platform.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="section">
          <div className="wrap cols">
            <div className="stack" id="authorize">
              <h2>{copy.authorize.heading}</h2>
              <p className="section-note">
                {copy.authorize.noteBeforeCode}
                <code>~/.agoras/tokens/</code>
                {copy.authorize.noteAfterCode}
              </p>
              <CodeBlock lines={authorizeLines(locale)} />
            </div>
            <div className="stack" id="automation">
              <h2>{copy.automation.heading}</h2>
              <p className="section-note">{copy.automation.note}</p>
              <CodeBlock lines={CONTENT_LINES} />
              <p className="section-note">
                {copy.automation.see}
                <Link href={docsHref(["content-files"], locale)}>
                  {copy.automation.contentFiles}
                </Link>
                {copy.automation.andThe}
                <a
                  href={ACTIONS_REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {copy.automation.githubAction}
                  <span className="sr-only"> {ui.externalNote}</span>
                </a>
              </p>
            </div>
          </div>
        </section>

        <section className="section" id="modular">
          <div className="wrap cols">
            <div className="stack">
              <h2>{copy.modular.heading}</h2>
              <p className="section-note">{copy.modular.note}</p>
              <CodeBlock lines={PACKAGE_LINES} />
            </div>
            <div className="stack">
              <h2>{copy.modular.whatYouGetHeading}</h2>
              <ul className="plain">
                {copy.modular.highlights.map((highlight) => (
                  <li key={highlight.label}>
                    <strong>{highlight.label}</strong>{" "}
                    {highlight.code ? <code>{highlight.code}</code> : null}
                    {highlight.code ? " " : ""}
                    {highlight.body}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <Faq items={copy.faq.items} heading={copy.faq.heading} />
      </main>
      <Footer locale={locale} languageHref={languageHref} />
    </>
  );
}
