import type { ReactNode } from "react";
import Footer from "@/app/components/footer";
import Header from "@/app/components/header";
import { JsonLdScript } from "@/app/components/json-ld-script";
import {
  formatReleaseDate,
  getReleases,
  releaseContentBase,
  releaseDateTime,
  type AgorasRelease,
} from "@/lib/agoras-release";
import { homeHref, type Locale } from "@/lib/i18n/locale";
import { UI } from "@/lib/i18n/ui";
import { renderReleaseMarkdown } from "@/lib/render-release-markdown";
import { HISTORY_URL, RELEASES_URL } from "@/lib/site";
import { buildCollectionPageSchema } from "@/lib/structured-data";
import "@/app/changelog.css";

function ExternalLink({
  href,
  children,
  note,
}: {
  href: string;
  children: ReactNode;
  note: string;
}) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr-only"> {note}</span>
    </a>
  );
}

function releaseDomId(version: string, used: Map<string, number>): string {
  const slug = version
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
  const base = `release-${slug || "untagged"}`;
  const count = used.get(base) ?? 0;
  used.set(base, count + 1);
  return count === 0 ? base : `${base}-${count + 1}`;
}

async function ReleaseEntry({
  release,
  domId,
  locale,
}: {
  release: AgorasRelease;
  domId: string;
  locale: Locale;
}) {
  const copy = UI[locale].changelog;
  const note = UI[locale].externalNote;
  const dateLabel = formatReleaseDate(release.publishedAt, locale);
  const dateTime = releaseDateTime(release.publishedAt);
  const notes = await renderReleaseMarkdown(release.body, {
    contentBase: releaseContentBase(release.version),
  });

  return (
    <li>
      <article className="release" aria-labelledby={domId}>
        <div className="release-heading">
          <h2 id={domId}>{release.version}</h2>
          {release.prerelease ? (
            <span className="release-badge">{copy.preRelease}</span>
          ) : null}
        </div>
        <p className="release-meta">
          {dateLabel && dateTime ? (
            <time dateTime={dateTime}>{dateLabel}</time>
          ) : null}
          <ExternalLink href={release.url} note={note}>
            {copy.viewOnGitHub}
          </ExternalLink>
        </p>
        {notes ? <div className="release-notes">{notes}</div> : null}
      </article>
    </li>
  );
}

export default async function ChangelogPage({ locale }: { locale: Locale }) {
  const releases = await getReleases();
  const usedIds = new Map<string, number>();
  const copy = UI[locale].changelog;
  const ui = UI[locale];
  const home = homeHref(locale);
  const languageHref = locale === "en" ? "/es/changelog/" : "/changelog/";
  const latestVersion = releases[0]?.version ?? null;
  const releaseTag = latestVersion
    ? latestVersion.startsWith("v")
      ? latestVersion
      : `v${latestVersion}`
    : null;

  return (
    <>
      <JsonLdScript
        data={buildCollectionPageSchema({
          url: `${home}changelog/`,
          name: copy.title,
          description: copy.description,
          locale,
          items: releases.map((release) => ({
            name: release.version,
            url: release.url,
          })),
        })}
      />
      <a className="skip-link" href="#content">
        {ui.skipLink}
      </a>
      <Header
        locale={locale}
        languageHref={languageHref}
        releaseTag={releaseTag}
      />
      <main id="content" tabIndex={-1} className="changelog">
        <div className="ed-hero">
          <div className="ed-wrap ed-wrap--narrow">
            <div className="ed-kicker">
              <span>{copy.title}</span>
              <span className="rule" />
              <span>{releaseTag ?? "GitHub"}</span>
            </div>
            <h1>{copy.heading}</h1>
            <p className="ed-lede">{copy.lede}</p>
            {locale !== "en" ? (
              <p className="ed-note release-language-note">
                {copy.releaseLanguageNote}
              </p>
            ) : null}
          </div>
        </div>
        <section className="ed-sec">
          <div className="ed-wrap ed-wrap--narrow">
            {releases.length === 0 ? (
              <p className="release-fallback">
                {copy.fallbackBefore}
                <ExternalLink href={RELEASES_URL} note={ui.externalNote}>
                  {copy.releasesPage}
                </ExternalLink>
                {copy.fallbackAfter}
              </p>
            ) : (
              <ol className="release-list">
                {releases.map((release) => (
                  <ReleaseEntry
                    key={release.url}
                    release={release}
                    domId={releaseDomId(release.version, usedIds)}
                    locale={locale}
                  />
                ))}
              </ol>
            )}
            <p className="release-history">
              {copy.historyBefore}
              <ExternalLink href={HISTORY_URL} note={ui.externalNote}>
                {copy.historyLink}
              </ExternalLink>
              {copy.historyAfter}
            </p>
          </div>
        </section>
      </main>
      <Footer locale={locale} languageHref={languageHref} />
    </>
  );
}
