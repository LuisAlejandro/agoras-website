import { Fragment } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Faq from "@/app/components/faq";
import Footer from "@/app/components/footer";
import Header from "@/app/components/header";
import InstallBlocks from "@/app/components/install-blocks";
import { JsonLdScript } from "@/app/components/json-ld-script";
import { getLatestRelease } from "@/lib/agoras-release";
import { FAQ_ITEMS } from "@/lib/faq";
import { canonicalPath, SOCIAL_TWITTER, socialOpenGraph } from "@/lib/metadata";
import { ACTIONS_REPO_URL, PLATFORMS } from "@/lib/site";
import { buildSiteGraph } from "@/lib/structured-data";

/** Twelve hours, the same interval as the GitHub release lookup. */
export const revalidate = 43200;

const HOME_TITLE =
  "agoras — publish and delete posts across ten social networks";
const HOME_DESCRIPTION =
  "Agoras is a Python CLI that publishes and deletes posts on X, Facebook, Instagram, LinkedIn, Discord, YouTube, TikTok, Threads, Telegram, and WhatsApp from one command.";
const OG_TITLE = "agoras — one CLI for ten social networks";
const OG_DESCRIPTION =
  "Publish and delete posts on X, Facebook, Instagram, LinkedIn, Discord, YouTube, TikTok, Threads, Telegram, and WhatsApp from one command.";

export const metadata: Metadata = {
  title: { absolute: HOME_TITLE },
  description: HOME_DESCRIPTION,
  alternates: { canonical: canonicalPath("/") },
  openGraph: {
    ...socialOpenGraph(),
    title: OG_TITLE,
    description: OG_DESCRIPTION,
    url: canonicalPath("/"),
    type: "website",
  },
  twitter: {
    ...SOCIAL_TWITTER,
    title: OG_TITLE,
    description: OG_DESCRIPTION,
  },
};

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

const AUTHORIZE_LINES: readonly CodeLine[] = [
  { text: "# once, per platform", kind: "comment" },
  { text: "agoras x authorize \\" },
  { text: '  --consumer-key "$CONSUMER_KEY" \\' },
  { text: '  --consumer-secret "$CONSUMER_SECRET"' },
  { text: "" },
  { text: "# as often as you like", kind: "comment" },
  { text: 'agoras x post --text "Hello World"' },
  { text: "agoras facebook video --video-url clip.mp4 \\" },
  { text: '  --video-title "My Video"' },
];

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

export default async function HomePage() {
  const latest = await getLatestRelease();

  return (
    <>
      <JsonLdScript data={buildSiteGraph(latest)} />
      <a className="skip-link" href="#content">
        Skip to content
      </a>
      <Header />
      <main id="content" tabIndex={-1}>
        <div className="hero">
          <div className="wrap">
            <h1>
              Publish and delete posts on <em>ten social networks</em> from one
              command.
            </h1>
            <p className="lede">
              Agoras is a Python command line utility for X, Facebook,
              Instagram, LinkedIn, Discord, YouTube, TikTok, Threads, Telegram,
              and WhatsApp. Authorize once, then post, thread, upload video, or
              delete — by hand or from CI.
            </p>
            {latest ? (
              <p className="version-pill">
                <Link href="/changelog/">
                  Latest release{" "}
                  <span className="version-pill-version">{latest.version}</span>
                </Link>
              </p>
            ) : null}
            <InstallBlocks />
            <div className="actions">
              <Link className="btn btn-primary" href="/docs/installation/">
                Get started
              </Link>
              <Link className="btn btn-ghost" href="/docs/">
                Read the docs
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
            <h2 id="networks-heading">Supported networks</h2>
            <p className="section-note">
              One CLI, one credential store, one content format. Each platform
              keeps its own guide and its own action set.
            </p>
            <ul className="platforms">
              {PLATFORMS.map((platform) => (
                <li key={platform.id}>
                  <Link href={platform.docsPath}>{platform.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="section">
          <div className="wrap cols">
            <div className="stack" id="authorize">
              <h2>Authorize once, post many times</h2>
              <p className="section-note">
                Credentials are stored encrypted under{" "}
                <code>~/.agoras/tokens/</code>. OAuth platforms refresh their
                own tokens. Credential flags belong on authorize.
              </p>
              <CodeBlock lines={AUTHORIZE_LINES} />
            </div>
            <div className="stack" id="automation">
              <h2>Built for automation</h2>
              <p className="section-note">
                Content files, environment variables, and GitHub Actions let the
                same command run unchanged on a laptop or in a pipeline.
              </p>
              <CodeBlock lines={CONTENT_LINES} />
              <p className="section-note">
                See <Link href="/docs/content-files/">content files</Link> and
                the{" "}
                <a
                  href={ACTIONS_REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub action.
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </p>
            </div>
          </div>
        </section>

        <section className="section" id="modular">
          <div className="wrap cols">
            <div className="stack">
              <h2>Modular by design</h2>
              <p className="section-note">
                Install the whole CLI, or only the layers you need. Platform
                support, core logic, media handling, and shared utilities ship
                as separate packages.
              </p>
              <CodeBlock lines={PACKAGE_LINES} />
            </div>
            <div className="stack">
              <h2>What you get</h2>
              <ul className="plain">
                <li>
                  <strong>Platform-first CLI.</strong>{" "}
                  <code>agoras x post</code> instead of a flag maze.
                </li>
                <li>
                  <strong>OAuth callback server.</strong> Browser-based
                  authorization where the network supports it.
                </li>
                <li>
                  <strong>Encrypted token store.</strong> Re-authorize once,
                  then keep posting.
                </li>
                <li>
                  <strong>Delete and thread actions</strong> alongside posting,
                  with the same content rules.
                </li>
              </ul>
            </div>
          </div>
        </section>

        <Faq items={FAQ_ITEMS} />
      </main>
      <Footer />
    </>
  );
}
