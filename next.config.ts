import type { NextConfig } from "next";
// The build-time wrapper is a separate entry point from the runtime SDK: the
// main `@sentry/nextjs` export resolves to the server bundle, which has no
// `withSentryConfig`.
import { withSentryConfig } from "@sentry/nextjs/config";
import { createMDX } from "fumadocs-mdx/next";

// Relative, not the `@/` alias: this file is loaded before tsconfig paths apply.
import {
  BLOG_INDEX_TAG,
  BLOG_LISTINGS_TAG,
  BLOG_POSTS_TAG,
  LLMS_FULL_TAG,
  SITEMAP_TAG,
} from "./lib/netlify/cache-tags";

/**
 * Both blog flags or neither.
 *
 * `FEATURE_BLOG` gates routes and server module loading; `NEXT_PUBLIC_FEATURE_BLOG`
 * is inlined into the client bundle and drives navigation. Setting one alone
 * produces a site whose nav links to pages that 404, which is invisible in a
 * green build. Next loads `.env` before this file, so these are the real values.
 */
function assertFeatureFlags(): void {
  const names = ["FEATURE_BLOG", "NEXT_PUBLIC_FEATURE_BLOG"] as const;

  for (const name of names) {
    const raw = process.env[name];
    if (raw !== undefined && raw !== "" && raw !== "0" && raw !== "1") {
      throw new Error(
        `${name} must be "0" or "1", but it is "${raw}". The flags are compared to "1", so any other value silently reads as off.`
      );
    }
  }

  const enabled = names.map((name) => process.env[name] === "1");
  if (enabled[0] === enabled[1]) return;

  throw new Error(
    `FEATURE_BLOG and NEXT_PUBLIC_FEATURE_BLOG disagree ` +
      `(${process.env.FEATURE_BLOG ?? "unset"} vs ${process.env.NEXT_PUBLIC_FEATURE_BLOG ?? "unset"}). ` +
      "Set both to 1 to publish the blog, or both to 0 to leave it off: " +
      "the server flag gates routes and module loading, the public mirror drives " +
      "navigation, and one without the other links visitors to pages that 404."
  );
}

assertFeatureFlags();

const nextConfig: NextConfig = {
  // Netlify builds this through the Next.js runtime (@netlify/plugin-nextjs),
  // so `next build` output stays in `.next`. That runtime serves route
  // handlers and ISR.
  trailingSlash: true,
  // Legacy Read the Docs URLs include both slashless and slash-terminated
  // forms (e.g. `/en/latest` and `/en/latest/`). Next's built-in trailing-slash
  // redirect runs before custom redirects and would add an extra hop to every
  // slashless legacy URL, so the redirects below handle both forms directly
  // and the final catch-all restores the trailing-slash behavior for normal
  // routes. Static files, `.well-known`, `/api`, and `/monitoring` are exempt.
  skipTrailingSlashRedirect: true,
  outputFileTracingIncludes: {
    "/*": ["./content/llms/**/*"],
  },
  headers() {
    const varyAccept = [{ key: "Vary", value: "Accept" }];
    const discoveryLink =
      '</llms.txt>; rel="describedby"; type="text/plain", </.well-known/api-catalog>; rel="api-catalog"; type="application/linkset+json"';
    // Discovery links and cache tags have to ride on the response itself. A
    // `[[headers]]` rule in netlify.toml only reaches static files on this
    // host, so a tag declared there would be attached to nothing.
    return [
      {
        source: "/:path*",
        headers: [{ key: "Link", value: discoveryLink }],
      },
      { source: "/", headers: varyAccept },
      { source: "/docs/:path*", headers: varyAccept },
      // A Spanish page is negotiated the same way: an `Accept: text/markdown`
      // request gets its twin, and the CDN has to know the response varies on it.
      { source: "/es", headers: varyAccept },
      { source: "/es/:path*", headers: varyAccept },
      {
        source: "/blog",
        headers: [
          {
            key: "Netlify-Cache-Tag",
            value: `${BLOG_INDEX_TAG}, ${BLOG_LISTINGS_TAG}`,
          },
        ],
      },
      {
        source: "/blog/posts/:path*",
        headers: [
          ...varyAccept,
          { key: "Netlify-Cache-Tag", value: BLOG_POSTS_TAG },
        ],
      },
      {
        source: "/blog/category/:path*",
        headers: [
          ...varyAccept,
          { key: "Netlify-Cache-Tag", value: BLOG_LISTINGS_TAG },
        ],
      },
      // A twin is a Markdown copy of a post body, so it needs the post tag too:
      // `revalidatePath` only clears Next's own cache, and the CDN drops a cached
      // `.md` when its tag is purged, not when the HTML beside it is.
      {
        source: "/markdown-twin/blog/:path*",
        headers: [{ key: "Netlify-Cache-Tag", value: BLOG_POSTS_TAG }],
      },
      {
        source: "/sitemap.xml",
        headers: [{ key: "Netlify-Cache-Tag", value: SITEMAP_TAG }],
      },
      // The full documentation corpus carries every published post body, so it
      // takes a tag of its own rather than riding on a blog one.
      {
        source: "/llms-full.txt",
        headers: [{ key: "Netlify-Cache-Tag", value: LLMS_FULL_TAG }],
      },
      {
        source: "/es/llms-full.txt",
        headers: [{ key: "Netlify-Cache-Tag", value: LLMS_FULL_TAG }],
      },
    ];
  },
  rewrites() {
    // Markdown twins. The rule sits in `afterFiles`, which Next tries after the
    // filesystem, so the real `/index.md` route keeps winning and only paths with
    // no route of their own reach the twin handler.
    return {
      afterFiles: [
        {
          source: "/:path((?!(?:_next|api|\\.well-known)).*)\\.md",
          destination: "/markdown-twin/:path",
        },
      ],
    };
  },
  redirects() {
    // Permanent (301) redirects from the old Read the Docs URL space.
    // Every local destination already carries its trailing slash so a legacy
    // URL never takes an extra redirect hop through trailing-slash redirects.
    const permanent = (source: string, destination: string) => ({
      source,
      destination,
      statusCode: 301 as const,
    });
    const REFERENCE = "https://reference.agoras.dev";
    const REPO = "https://github.com/LuisAlejandro/agoras/blob/develop";

    return [
      // Landing, version roots, and RTD index pages.
      permanent("/en", "/"),
      permanent("/en/latest", "/"),
      permanent("/en/stable", "/"),
      permanent("/en/latest/index.html", "/"),
      permanent("/en/stable/index.html", "/"),
      permanent("/index.html", "/"),
      permanent("/en/:version/index.html", "/"),
      permanent("/en/:version", "/"),

      // Contents hub.
      permanent("/en/:version/contents.html", "/docs/"),
      permanent("/contents.html", "/docs/"),

      // API reference stays on Sphinx under reference.agoras.dev.
      permanent("/en/:version/api.html", `${REFERENCE}/en/latest/api.html`),
      permanent("/api.html", `${REFERENCE}/en/latest/api.html`),
      permanent(
        "/en/:version/api/:slug.html",
        `${REFERENCE}/en/latest/api/:slug.html`
      ),
      permanent("/api/:slug.html", `${REFERENCE}/en/latest/api/:slug.html`),
      permanent("/docs/api", `${REFERENCE}/`),

      // Sphinx index pages, history, and project metadata pages.
      permanent(
        "/en/:version/genindex.html",
        `${REFERENCE}/en/latest/genindex.html`
      ),
      permanent("/genindex.html", `${REFERENCE}/en/latest/genindex.html`),
      permanent(
        "/en/:version/py-modindex.html",
        `${REFERENCE}/en/latest/py-modindex.html`
      ),
      permanent("/py-modindex.html", `${REFERENCE}/en/latest/py-modindex.html`),
      permanent("/en/:version/history.html", "/changelog/"),
      permanent("/history.html", "/changelog/"),
      permanent("/en/:version/contributing.html", `${REPO}/CONTRIBUTING.rst`),
      permanent("/contributing.html", `${REPO}/CONTRIBUTING.rst`),
      permanent("/en/:version/authors.html", `${REPO}/AUTHORS.rst`),
      permanent("/authors.html", `${REPO}/AUTHORS.rst`),
      permanent("/en/:version/maintainer.html", `${REPO}/MAINTAINER.rst`),
      permanent("/maintainer.html", `${REPO}/MAINTAINER.rst`),
      permanent("/en/:version/search.html", "/docs/"),
      permanent("/search.html", "/docs/"),

      // Migration guide index lives at /docs/migration/.
      permanent("/en/:version/migration/index.html", "/docs/migration/"),
      permanent("/en/:version/migration", "/docs/migration/"),
      permanent("/migration/index.html", "/docs/migration/"),
      permanent("/migration", "/docs/migration/"),

      // Sphinx source views stay with the API reference, not the MDX docs.
      permanent(
        "/en/:version/_modules/:path*.html",
        `${REFERENCE}/en/latest/_modules/:path*.html`
      ),

      // Twitter was renamed to X. Also repair the old redirect destinations.
      permanent("/en/:version/twitter.html", "/docs/x/"),
      permanent(
        "/en/:version/credentials/twitter.html",
        "/docs/credentials/x/"
      ),
      permanent("/docs/twitter", "/docs/x/"),
      permanent("/docs/credentials/twitter", "/docs/credentials/x/"),

      // Every versioned doc page: latest, stable, and tagged releases.
      permanent("/en/:version/:path*.html", "/docs/:path*/"),

      // Unversioned doc pages (e.g. /installation.html). Excludes app routes,
      // static asset folders, `.well-known`, and never matches `.md` twins.
      permanent(
        "/:path((?!_next(?:\\/|$)|api(?:\\/|$)|assets(?:\\/|$)|images(?:\\/|$)|fonts(?:\\/|$)|monitoring(?:\\/|$)|changelog(?:\\/|$)|blog(?:\\/|$)|admin(?:\\/|$)|es(?:\\/|$)|docs(?:\\/|$)|\\.well-known(?:\\/|$)).*)\\.html",
        "/docs/:path/"
      ),

      // Trailing-slash normalization for normal routes, matching the
      // `trailingSlash: true` behavior that `skipTrailingSlashRedirect`
      // disables. Only slashless, non-file paths outside the excluded prefixes
      // are matched.
      permanent(
        "/:path((?!.*\\/$)(?!.*\\.[^/]*$)(?!_next(?:\\/|$)|api(?:\\/|$)|assets(?:\\/|$)|images(?:\\/|$)|fonts(?:\\/|$)|monitoring(?:\\/|$)|\\.well-known(?:\\/|$)).+)",
        "/:path/"
      ),
    ];
  },
};

/** Compiles `content/docs` into this Next.js build. */
const withMDX = createMDX();

// Source-map upload and release creation only run when a token is present;
// without one the wrapper is a no-op and a local or offline build still works.
// `/monitoring` is the tunnel route, so Sentry events are not rewritten into
// a Markdown twin by the discovery proxy.
export default withSentryConfig(withMDX(nextConfig), {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: !process.env.SENTRY_AUTH_TOKEN,
  tunnelRoute: "/monitoring",
  widenClientFileUpload: false,
  suppressOnRouterTransitionStartWarning: true,
});
