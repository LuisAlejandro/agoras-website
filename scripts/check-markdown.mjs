#!/usr/bin/env node
/**
 * Self-checks for Markdown negotiation, twin routing, discovery copy, and the
 * generated agent skills index.
 *
 * Run by `make test`, beside the docs and i18n checks.
 */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";

import { FEATURE_BLOG } from "../lib/features.ts";
import { acceptPrefersMarkdown } from "../lib/markdown/accept-negotiation.ts";
import { DOC_TWIN_PATHS, hasMarkdownTwin } from "../lib/markdown/has-twin.ts";
import {
  getMarketingNarrative,
  latestLine,
  substituteMarketingPlaceholders,
} from "../lib/markdown/marketing-copy.ts";

const checks = [];

function check(name, fn) {
  checks.push([name, fn]);
}

check("browser Accept keeps HTML", () => {
  assert.equal(
    acceptPrefersMarkdown(
      "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"
    ),
    false
  );
});

check("text/markdown Accept selects Markdown", () => {
  assert.equal(acceptPrefersMarkdown("text/markdown"), true);
});

check("zero quality and wildcard Accept do not select Markdown", () => {
  assert.equal(acceptPrefersMarkdown("text/markdown;q=0"), false);
  assert.equal(acceptPrefersMarkdown("text/*"), false);
  assert.equal(acceptPrefersMarkdown("*/*"), false);
});

check("quality preference selects the higher-quality representation", () => {
  assert.equal(
    acceptPrefersMarkdown("text/markdown;q=0.9,text/html;q=0.8"),
    true
  );
  assert.equal(
    acceptPrefersMarkdown("text/markdown;q=0.8,text/html;q=0.9"),
    false
  );
});

check("equal quality uses header order", () => {
  assert.equal(
    acceptPrefersMarkdown("text/markdown;q=0.8,text/html;q=0.8"),
    true
  );
  assert.equal(
    acceptPrefersMarkdown("text/html;q=0.8,text/markdown;q=0.8"),
    false
  );
});

check("malformed or duplicate q parameters are ignored", () => {
  assert.equal(
    acceptPrefersMarkdown("text/markdown;q=invalid,text/html;q=0"),
    false
  );
  assert.equal(
    acceptPrefersMarkdown("text/markdown;q=0.8;q=1,text/html;q=0"),
    false
  );
});

check("proxy negotiates only mapped, safe twin paths", () => {
  assert.equal(hasMarkdownTwin([]), true);
  assert.equal(hasMarkdownTwin(["docs", "installation"]), true);
  assert.equal(hasMarkdownTwin(["docs", "not-a-page"]), false);
  assert.equal(hasMarkdownTwin(["docs", ".."]), false);
});

check("a translated locale negotiates its own twins", () => {
  assert.equal(hasMarkdownTwin(["es"]), true);
  assert.equal(hasMarkdownTwin(["es", "docs", "installation"]), true);
  assert.equal(hasMarkdownTwin(["es", "docs", "not-a-page"]), false);
  assert.equal(hasMarkdownTwin(["es", "docs", ".."]), false);
  // The blog publishes in English only, and an unknown prefix is not a locale.
  assert.equal(hasMarkdownTwin(["es", "blog", "posts", "a-post"]), false);
  assert.equal(hasMarkdownTwin(["fr", "docs", "installation"]), false);
});

// The blog branch of hasMarkdownTwin is only reachable with the flag on, and
// package.json sets it for this script. Asserted so the checks below cannot
// pass by being unreachable.
check("blog twin checks run with the blog flag on", () => {
  assert.equal(FEATURE_BLOG, true);
});

check("blog files with an extension have no Markdown twin", () => {
  assert.equal(hasMarkdownTwin(["blog", "posts", "a-post"]), true);
  assert.equal(hasMarkdownTwin(["blog", "posts", "feed.xml"]), false);
  assert.equal(hasMarkdownTwin(["blog", "posts", "atom.xml"]), false);
  assert.equal(hasMarkdownTwin(["blog", "posts", "feed.json"]), false);
});

check("proxy docs mapping matches the English Markdown files", () => {
  const docsRoot = resolve("content/docs");
  const paths = [];
  const translations = [];
  const visit = (directory) => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) {
        visit(path);
      } else if (entry.name.endsWith(".mdx")) {
        const translated = entry.name.endsWith(".es.mdx");
        let slug = relative(docsRoot, path).replace(/\.(?:es\.)?mdx$/, "");
        if (slug === "index") slug = "";
        else if (slug.endsWith("/index")) slug = slug.slice(0, -6);
        if (translated) translations.push(slug);
        else paths.push(slug);
      }
    }
  };
  visit(docsRoot);
  assert.deepEqual([...DOC_TWIN_PATHS].sort(), paths.sort());
  // One twin list serves both languages, so every translated page must map to
  // a published slug. Translation is incremental, so this is a subset check.
  for (const slug of translations) {
    assert.ok(DOC_TWIN_PATHS.has(slug), `translated page has no twin: ${slug}`);
  }
});

check("the twin resolver keeps English paths unprefixed", () => {
  const resolver = readFileSync(
    new URL("../lib/markdown/resolve-twin.ts", import.meta.url),
    "utf8"
  );
  // A locale segment only counts when it is a published non-default locale;
  // otherwise `/docs/...` would resolve as an unknown first segment and 404.
  assert.match(resolver, /locale !== DEFAULT_LOCALE && locale === segment/);
  assert.doesNotMatch(resolver, /if \(!locale\) return null;/);
});

check("each language has a homepage narrative with its placeholders", () => {
  for (const locale of ["en", "es"]) {
    const narrative = getMarketingNarrative(locale);
    assert.ok(narrative.length > 200, `${locale}: narrative is too short`);
    assert.ok(
      narrative.includes("{{DERIVED_AVAILABILITY}}") &&
        narrative.includes("{{DERIVED_CAPTURES}}"),
      `${locale}: narrative lost a placeholder`
    );
    assert.ok(
      narrative.includes("{{SITE_URL}}") &&
        narrative.includes("{{LATEST_VERSION}}"),
      `${locale}: narrative lost a site or version placeholder`
    );
    assert.ok(
      !substituteMarketingPlaceholders(narrative, "a", "b").includes("{{"),
      `${locale}: placeholder left unresolved`
    );
  }
});

check(
  "marketing substitutions require and resolve derived placeholders",
  () => {
    const narrative = getMarketingNarrative();
    const output = substituteMarketingPlaceholders(
      narrative,
      "derived availability",
      "derived captures",
      "latest release v9.8.7"
    );
    assert.ok(!output.includes("{{"));
    assert.ok(output.includes("latest release v9.8.7"));
    assert.throws(
      () => substituteMarketingPlaceholders("{{DERIVED_CAPTURES}}", "", ""),
      /missing DERIVED_AVAILABILITY/
    );
    assert.throws(
      () => substituteMarketingPlaceholders("{{DERIVED_AVAILABILITY}}", "", ""),
      /missing DERIVED_CAPTURES/
    );
    assert.throws(
      () =>
        substituteMarketingPlaceholders(
          "{{DERIVED_AVAILABILITY}} {{DERIVED_CAPTURES}} {{OTHER}}",
          "",
          ""
        ),
      /unresolved placeholder/
    );
  }
);

check("missing releases make no version or download claim", () => {
  const missing = latestLine(null);
  assert.doesNotMatch(missing, /\bv?\d+(?:\.\d+){1,3}\b/);
  assert.doesNotMatch(missing, /https?:\/\//);
});

check("a published release names its version", () => {
  assert.match(
    latestLine({
      version: "v9.8.7",
      publishedAt: "2026-01-01T00:00:00Z",
      url: "https://github.com/LuisAlejandro/agoras/releases/tag/v9.8.7",
      body: "",
      prerelease: false,
    }),
    /v9\.8\.7/
  );
});

check(
  "discovery copy and agent surfaces are clean of template leftovers",
  () => {
    const files = [
      "content/llms/README.md",
      "content/llms/home.md",
      "content/llms/home.es.md",
      "content/llms/agents.es.md",
      "public/agents.md",
      "public/.well-known/agent-skills/site-discovery/SKILL.md",
      "public/.well-known/agent-skills/citation/SKILL.md",
      "public/.well-known/agent-skills/install-agoras/SKILL.md",
      "public/.well-known/agent-skills/authorize-credentials/SKILL.md",
    ];
    for (const file of files) {
      assert.ok(existsSync(file), `${file}: missing`);
      const body = readFileSync(file, "utf8");
      assert.doesNotMatch(
        body,
        /\bmash\b|letsma\.sh|letsmash/i,
        `${file}: leftover Mash reference`
      );
    }
    const requiredRoutes = [
      "app/llms.txt/route.ts",
      "app/llms-full.txt/route.ts",
      "app/es/llms-full.txt/route.ts",
      "app/index.md/route.ts",
      "app/ai.txt/route.ts",
      "app/markdown-twin/[[...path]]/route.ts",
      "app/.well-known/api-catalog/route.ts",
      "app/.well-known/agent-permissions.json/route.ts",
      "proxy.ts",
    ];
    for (const route of requiredRoutes) {
      assert.ok(existsSync(route), `${route}: missing`);
    }
  }
);

check("discovery links resolve to published surfaces", () => {
  const files = [
    "content/llms/home.md",
    "content/llms/home.es.md",
    "content/llms/agents.es.md",
    "public/agents.md",
    "public/.well-known/agent-skills/site-discovery/SKILL.md",
    "public/.well-known/agent-skills/citation/SKILL.md",
    "public/.well-known/agent-skills/install-agoras/SKILL.md",
    "public/.well-known/agent-skills/authorize-credentials/SKILL.md",
  ];
  const knownRoutes = new Set([
    "/",
    "/es/",
    "/changelog/",
    "/es/changelog/",
    "/llms.txt",
    "/llms-full.txt",
    "/index.md",
    "/ai.txt",
    "/es/llms.txt",
    "/es/llms-full.txt",
    "/es/index.md",
    "/es/ai.txt",
    "/es/agents.md",
    "/agents.md",
    "/api/search",
    "/robots.txt",
    "/sitemap.xml",
    "/.well-known/api-catalog",
    "/es/.well-known/api-catalog",
    "/.well-known/agent-permissions.json",
    "/.well-known/agent-skills/index.json",
  ]);
  const docsSlug = (pathname) => {
    const withoutLocale = pathname.replace(/^\/es(?=\/docs)/, "");
    if (withoutLocale === "/docs" || withoutLocale === "/docs/") return "";
    const match = /^\/docs\/(.+?)\/?$/.exec(withoutLocale);
    return match ? match[1] : null;
  };
  const linkPattern = /\[[^\]]*\]\(([^)\s]+)\)/g;
  for (const file of files) {
    const body = readFileSync(file, "utf8");
    for (const match of body.matchAll(linkPattern)) {
      const target = match[1];
      if (!target.startsWith("/") || target.includes("{{")) continue;
      const pathname = target.split(/[?#]/)[0];
      if (
        knownRoutes.has(pathname) ||
        existsSync(join("public", pathname.replace(/^\//, "")))
      ) {
        continue;
      }
      if (pathname === "/es") continue;
      if (
        existsSync(join("public", pathname.replace(/^\//, ""))) ||
        DOC_TWIN_PATHS.has(docsSlug(pathname) ?? "\u0000")
      ) {
        continue;
      }
      assert.fail(`${file}: broken discovery link ${target}`);
    }
  }
});

check("llms.txt and ai.txt sources carry the Agoras canon", () => {
  for (const file of ["app/llms.txt/route.ts", "app/es/llms.txt/route.ts"]) {
    const body = readFileSync(file, "utf8");
    assert.match(body, /# Agoras/);
    assert.match(body, /getLatestRelease/);
    assert.match(body, /REFERENCE_URL/);
    assert.match(body, /llms-full\.txt/);
    assert.doesNotMatch(body, /\bmash\b|letsma\.sh|letsmash/i);
  }
  for (const file of ["app/ai.txt/route.ts", "app/es/ai.txt/route.ts"]) {
    const body = readFileSync(file, "utf8");
    assert.match(body, /getLatestRelease/);
    assert.match(body, /LICENSE/);
    assert.match(body, /REPO_URL/);
    assert.doesNotMatch(body, /\bmash\b|letsma\.sh|letsmash/i);
  }
});

check("the agent skills index matches the committed skill files", () => {
  const indexPath = "public/.well-known/agent-skills/index.json";
  assert.ok(existsSync(indexPath), `${indexPath}: missing`);
  const { skills } = JSON.parse(readFileSync(indexPath, "utf8"));
  assert.ok(Array.isArray(skills) && skills.length >= 2);
  for (const skill of skills) {
    const file = resolve("public", skill.url.replace(/^\//, ""));
    const digest = createHash("sha256")
      .update(readFileSync(file))
      .digest("hex");
    assert.equal(skill.sha256, digest, `${skill.url}: stale hash`);
  }
});

check("next.config wires discovery headers and twin rewrites", () => {
  const config = readFileSync("next.config.ts", "utf8");
  assert.match(config, /outputFileTracingIncludes/);
  assert.match(config, /content\/llms/);
  assert.match(config, /rel="describedby"/);
  assert.match(config, /rel="api-catalog"/);
  assert.match(config, /afterFiles/);
  assert.match(config, /markdown-twin/);
  assert.match(config, /withSentryConfig/);
});

let failed = 0;

for (const [name, fn] of checks) {
  try {
    fn();
  } catch (error) {
    failed += 1;
    console.error(`FAIL  ${name}`);
    console.error(`      ${error.message.split("\n").join("\n      ")}`);
  }
}

if (failed > 0) {
  console.error(`\n${failed} of ${checks.length} Markdown checks failed`);
  process.exit(1);
}

console.log(`${checks.length} Markdown checks pass`);
