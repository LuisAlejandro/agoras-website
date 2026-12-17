import type { Metadata } from "next";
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
import { canonicalPath, SOCIAL_TWITTER, socialOpenGraph } from "@/lib/metadata";
import { renderReleaseMarkdown } from "@/lib/render-release-markdown";
import { APP_NAME, HISTORY_URL, RELEASES_URL } from "@/lib/site";
import { buildCollectionPageSchema } from "@/lib/structured-data";

/** Twelve hours, the same interval as the GitHub release lookup. */
export const revalidate = 43200;

const TITLE = "Changelog";
const DESCRIPTION =
  "Release notes for Agoras, loaded from GitHub Releases. Each note lists the version, publication date, and changes.";
const FULL_TITLE = `${TITLE} — ${APP_NAME}`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: canonicalPath("/changelog/") },
  openGraph: {
    ...socialOpenGraph(),
    title: FULL_TITLE,
    description: DESCRIPTION,
    url: canonicalPath("/changelog/"),
    type: "website",
  },
  twitter: {
    ...SOCIAL_TWITTER,
    title: FULL_TITLE,
    description: DESCRIPTION,
  },
};

function ExternalLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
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
}: {
  release: AgorasRelease;
  domId: string;
}) {
  const dateLabel = formatReleaseDate(release.publishedAt);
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
            <span className="release-badge">Pre-release</span>
          ) : null}
        </div>
        <p className="release-meta">
          {dateLabel && dateTime ? (
            <time dateTime={dateTime}>{dateLabel}</time>
          ) : null}
          <ExternalLink href={release.url}>View on GitHub</ExternalLink>
        </p>
        {notes ? <div className="release-notes">{notes}</div> : null}
      </article>
    </li>
  );
}

export default async function ChangelogPage() {
  const releases = await getReleases();
  const usedIds = new Map<string, number>();

  return (
    <>
      <JsonLdScript
        data={buildCollectionPageSchema({
          url: "/changelog/",
          name: TITLE,
          description: DESCRIPTION,
          items: releases.map((release) => ({
            name: release.version,
            url: release.url,
          })),
        })}
      />
      <a className="skip-link" href="#content">
        Skip to content
      </a>
      <Header />
      <main id="content" tabIndex={-1}>
        <div className="hero">
          <div className="wrap">
            <h1>Changelog</h1>
            <p className="lede">
              Release notes for Agoras, loaded from GitHub. Each entry links to
              the release that published it.
            </p>
          </div>
        </div>
        <section className="section">
          <div className="wrap">
            {releases.length === 0 ? (
              <p className="section-note release-fallback">
                Release notes could not be loaded from GitHub. Read them on the{" "}
                <ExternalLink href={RELEASES_URL}>
                  GitHub releases page
                </ExternalLink>
                .
              </p>
            ) : (
              <ol className="release-list">
                {releases.map((release) => (
                  <ReleaseEntry
                    key={release.url}
                    release={release}
                    domId={releaseDomId(release.version, usedIds)}
                  />
                ))}
              </ol>
            )}
            <p className="section-note release-history">
              Legacy releases that were not published on GitHub are listed in{" "}
              <ExternalLink href={HISTORY_URL}>HISTORY.rst</ExternalLink>.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
