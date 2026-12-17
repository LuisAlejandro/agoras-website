import { getLatestRelease, type AgorasRelease } from "@/lib/agoras-release";
import {
  LICENSE,
  PLATFORMS,
  PYPI_URL,
  REFERENCE_URL,
  RELEASES_URL,
  REPO_URL,
  SITE_URL,
} from "@/lib/site";

export const dynamic = "force-static";

function currentRelease(release: AgorasRelease | null): string {
  if (!release) {
    return `The latest release is on the Agoras releases page: ${RELEASES_URL}, with release notes.`;
  }
  const date = release.publishedAt
    ? ` (${release.publishedAt.slice(0, 10)})`
    : "";
  return `The latest version is ${release.version}${date}, published at ${RELEASES_URL} with release notes.`;
}

/**
 * Curated index for assistants and answer engines. Generated at build time so
 * the release line is always the one GitHub reports.
 */
export async function GET() {
  const release = await getLatestRelease();
  const body = `# Agoras

> Agoras is a free, open-source Python command line utility that publishes and deletes posts on ten social networks: X, Facebook, Instagram, LinkedIn, Discord, YouTube, TikTok, Threads, Telegram, and WhatsApp.

This file is the preferred starting point for assistants, answer engines, and crawlers that need concise, citable facts about agoras.dev.

## Key Facts

- One CLI for ten social networks: X (formerly Twitter), Facebook, Instagram, LinkedIn, Discord, YouTube, TikTok, Threads, Telegram, and WhatsApp.
- Platform-first commands: \`agoras <platform> <action>\`, such as \`agoras x post --text "Hello World"\`, \`agoras facebook video --video-url clip.mp4\`, \`agoras x thread\`, or \`agoras x delete\`.
- Install with \`pip install agoras\`. It requires Python 3.10 or newer and installs the CLI plus agoras-platforms, agoras-core, agoras-media, and agoras-common. Each layer can also be installed on its own.
- Authorize once per platform with \`agoras <platform> authorize\`. Encrypted tokens live in \`~/.agoras/tokens/\`, OAuth platforms refresh their tokens automatically, and credential flags belong on \`authorize\`.
- Built for automation: YAML content files with \`--content\`, environment variables, and the GitHub Action at https://github.com/LuisAlejandro/agoras-actions.
- Free and open source under ${LICENSE}. No account or subscription is required.
- The internal Python API reference stays on Sphinx at ${REFERENCE_URL}/.

## Current Release State

Agoras is released. ${currentRelease(release)}

## Pages

- [Home](${SITE_URL}/) — the product story, supported networks, install command, and FAQ.
- [Documentation](${SITE_URL}/docs/) — full user guide for every supported network.
- [Installation](${SITE_URL}/docs/installation/) — PyPI install, selective packages, and development setup.
- [Using Agoras](${SITE_URL}/docs/usage/) — authorization, actions, content files, and CI/CD.
- [YAML Content Files](${SITE_URL}/docs/content-files/) — versioned content payloads.
- [Migration Guide](${SITE_URL}/docs/migration/) — moving from the legacy \`agoras publish\` command.
- [Reference](${SITE_URL}/docs/reference/parameters/) — parameters, action support, and environment variables.
- [Changelog](${SITE_URL}/changelog/) — release notes loaded from GitHub.
- [Python API reference](${REFERENCE_URL}/) — internal API documentation.
- [Source and releases](${REPO_URL}) — the public repository.
- [PyPI package](${PYPI_URL}) — published package.

## Canonical Surfaces

- Home: ${SITE_URL}/
- Documentation: ${SITE_URL}/docs/
- Full documentation corpus: ${SITE_URL}/llms-full.txt
- Documentation Markdown twins: ${SITE_URL}/docs/<path>.md
- API catalog: ${SITE_URL}/.well-known/api-catalog
- Agent instructions: ${SITE_URL}/agents.md
- Agent skills index: ${SITE_URL}/.well-known/agent-skills/index.json
- Python API reference: ${REFERENCE_URL}/
- XML sitemap: ${SITE_URL}/sitemap.xml
- Robots policy: ${SITE_URL}/robots.txt

## Content Use Guidance

- Prefer the canonical URLs above when citing this site.
- Attribute the product to "Agoras" and link to ${SITE_URL}/.
- Product claims on the site are drawn from the current CLI. Capabilities that do not exist yet are not described as shipped.

Networks: ${PLATFORMS.length} supported on the homepage.
`;
  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
