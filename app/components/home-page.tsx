import { Fragment } from "react";
import Link from "next/link";
import Footer from "@/app/components/footer";
import Header from "@/app/components/header";
import InstallBlocks from "@/app/components/install-blocks";
import { JsonLdScript } from "@/app/components/json-ld-script";
import PlatformIcon from "@/app/components/platform-icon";
import "@/app/home.css";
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
    <pre className="code">
      <code>
        {lines.map((line, index) => (
          <Fragment key={`${index}-${line.text}`}>
            {index > 0 ? "\n" : null}
            {line.kind === "prompt" ? (
              <span className="token-prompt">$ </span>
            ) : null}
            <span className={line.kind === "comment" ? "c" : undefined}>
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

const PACKAGE_TREE = [
  "agoras (CLI)",
  "└── agoras-platforms",
  "    └── agoras-core",
  "        ├── agoras-media",
  "        └── agoras-common",
].join("\n");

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
  const languageHref = homeHref(otherLocale(locale));
  const version = latest?.version ?? null;
  const releaseTag = version
    ? version.startsWith("v")
      ? version
      : `v${version}`
    : null;

  return (
    <div className="home">
      <JsonLdScript data={buildSiteGraph(latest, locale)} />
      <a className="skip-link" href="#content">
        {ui.skipLink}
      </a>

      <Header
        locale={locale}
        languageHref={languageHref}
        releaseTag={releaseTag}
      />

      <main id="content" tabIndex={-1}>
        <div className="h-wrap">
          <section className="home-hero">
            <div className="kicker cap">
              {version ? (
                <span>No. {version.replace(/^v/, "")}</span>
              ) : (
                <span>Agoras</span>
              )}
              <span className="rule" />
              <span>{copy.hero.kicker}</span>
            </div>
            <h1>
              {copy.hero.heading.before}
              <em>{copy.hero.heading.emphasis}</em>
              {copy.hero.heading.after}
            </h1>

            <div className="hero-grid">
              <div className="hero-left">
                <p className="lede">{copy.hero.lede}</p>
                <InstallBlocks locale={locale} />
                <div className="actions">
                  <Link
                    className="btn"
                    href={docsHref(["installation"], locale)}
                  >
                    {copy.hero.getStarted}
                  </Link>
                  <Link className="btn ghost" href={docsHref([], locale)}>
                    {copy.hero.readDocs}
                  </Link>
                  {releaseTag ? (
                    <span className="edition">
                      <i aria-hidden="true" />
                      {copy.hero.latestRelease} — {releaseTag}
                    </span>
                  ) : null}
                </div>
              </div>
              <figure className="plate">
                <div className="plate-cap cap">
                  <span>{copy.hero.plateLabel}</span>
                  <span>{copy.hero.plateCaption}</span>
                </div>
                <div className="plate-grid">
                  {PLATFORMS.map((platform) => (
                    <div className="cell" key={platform.id}>
                      <PlatformIcon id={platform.id} />
                      <span>{platform.label}</span>
                    </div>
                  ))}
                </div>
                <figcaption className="plate-note">
                  {copy.hero.plateNote}
                </figcaption>
              </figure>
            </div>
          </section>

          <section
            className="sec"
            id="networks"
            aria-labelledby="networks-heading"
          >
            <div className="sec-title">
              <span className="num">01</span>
              <h2 id="networks-heading">{copy.networks.heading}</h2>
              <p>{copy.networks.note}</p>
            </div>
            <div className="netgrid">
              {PLATFORMS.map((platform) => (
                <Link
                  className="net"
                  href={docsHref([platform.id], locale)}
                  key={platform.id}
                >
                  <PlatformIcon id={platform.id} />
                  <span className="nm">{platform.label}</span>
                  <span className="lnk">{copy.networks.guideLink} →</span>
                </Link>
              ))}
            </div>
          </section>

          <section className="sec">
            <div className="duo">
              <div id="authorize">
                <h3>{copy.authorize.heading}</h3>
                <p>
                  {copy.authorize.noteBeforeCode}
                  <code>~/.agoras/tokens/</code>
                  {copy.authorize.noteAfterCode}
                </p>
                <CodeBlock lines={authorizeLines(locale)} />
              </div>
              <div id="automation">
                <h3>{copy.automation.heading}</h3>
                <p>{copy.automation.note}</p>
                <CodeBlock lines={CONTENT_LINES} />
                <p className="callout">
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
        </div>

        <section className="modular-band" id="modular">
          <div className="h-wrap">
            <div className="sec-title">
              <span className="num">02</span>
              <h2 id="modular-heading">{copy.modular.heading}</h2>
              <p>{copy.modular.note}</p>
            </div>
            <div className="mod">
              <pre className="tree">{PACKAGE_TREE}</pre>
              <div className="hlist">
                {copy.modular.highlights.map((highlight, index) => (
                  <div className="hitem" key={highlight.label}>
                    <span className="num">
                      {index === 0
                        ? `${copy.modular.whatYouGetHeading} — 01`
                        : String(index + 1).padStart(2, "0")}
                    </span>
                    <b>{highlight.label}</b>
                    <span className="t">
                      {highlight.code ? <code>{highlight.code}</code> : null}
                      {highlight.code ? " " : ""}
                      {highlight.body}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <div className="h-wrap">
          <section className="sec" id="faq" aria-labelledby="faq-heading">
            <div className="sec-title">
              <span className="num">03</span>
              <h2 id="faq-heading">{copy.faq.heading}</h2>
            </div>
            <div className="faqgrid">
              {copy.faq.items.map((item) => (
                <div className="qa" key={item.question}>
                  <h4>{item.question}</h4>
                  <p>{item.answer}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      <Footer locale={locale} languageHref={languageHref} />
    </div>
  );
}
