import { LICENSE, SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

/**
 * robots.txt is a plain-text route rather than `app/robots.ts` because the
 * Content-Signal directive has no field in Next's MetadataRoute.Robots.
 *
 * Signal choice: agoras.dev exists to be found, quoted, and cited, and Agoras
 * is GPL-3.0-or-later. Opting out of model training would gain the product
 * nothing and sit awkwardly beside its licence, so all three signals are `yes`.
 * Flip AI_TRAIN to "no" to withhold the page from training corpora while still
 * allowing real-time answer-engine use.
 */
const AI_TRAIN = "yes";

const CONTENT_SIGNAL = `search=yes, ai-input=yes, ai-train=${AI_TRAIN}`;

const BASE_URL = SITE_URL;

/** The Host directive takes a bare hostname, never a scheme. */
const HOST = new URL(BASE_URL).hostname;

const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-Web",
  "Claude-SearchBot",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot",
  "Applebot-Extended",
  "Bingbot",
  "CCBot",
  "meta-externalagent",
];

function crawlerBlock(userAgent: string): string {
  return `User-agent: ${userAgent}\nAllow: /\nDisallow: /admin/\nDisallow: /api/\nContent-Signal: ${CONTENT_SIGNAL}\n`;
}

export function GET() {
  const body = `# ${BASE_URL}
# Public product site and documentation. Free and open source under ${LICENSE}.

User-agent: *
Allow: /
Disallow: /admin/
Disallow: /api/
Content-Signal: ${CONTENT_SIGNAL}

# Named AI crawlers and answer engines, declared explicitly rather than
# relying on the wildcard so the policy is visible to each operator.
${AI_CRAWLERS.map(crawlerBlock).join("\n")}
# Canonical host, for the engines that still read the Host directive.
Host: ${HOST}
Sitemap: ${BASE_URL}/sitemap.xml
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
