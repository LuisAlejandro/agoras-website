#!/usr/bin/env node
/**
 * Self-checks for the two-language site.
 *
 * The structural walk compares English and Spanish copy key by key, so a
 * missing row or a half-finished translation fails here instead of in front of
 * a reader. It also checks that each locale has a root layout with its own
 * `<html lang>`, that the docs loader is locale-aware, and that the sitemap
 * and `Vary` header know about the Spanish tree.
 *
 * Run by `make test`, beside the docs and redirect checks.
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";

import { FACTS } from "../lib/i18n/facts.ts";
import {
  DEFAULT_LOCALE,
  LOCALES,
  homeHref,
  languageAlternates,
  localePrefix,
  otherLocale,
} from "../lib/i18n/locale.ts";
import { MARKETING } from "../lib/i18n/marketing.ts";
import { UI } from "../lib/i18n/ui.ts";

const checks = [];

function check(name, fn) {
  checks.push([name, fn]);
}

const appRoot = new URL("../app/", import.meta.url);
const source = (path) => readFileSync(new URL(path, appRoot), "utf8");
const rootSource = (path) =>
  readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const walk = (dir) => readdirSync(new URL(dir, appRoot), { recursive: true });
const appFiles = walk("")
  .map(String)
  .filter((path) => !path.endsWith("/"));

/** Every leaf string in a copy tree, with its key path. */
function leaves(value, path = "", into = []) {
  if (Array.isArray(value)) {
    value.forEach((item, index) => leaves(item, `${path}[${index}]`, into));
  } else if (value && typeof value === "object") {
    for (const [key, item] of Object.entries(value)) {
      leaves(item, path ? `${path}.${key}` : key, into);
    }
  } else {
    into.push([path, value]);
  }
  return into;
}

/**
 * Walk two copy trees together. Returns the mismatches: a key only one locale
 * has, a list of a different length, or a value of a different kind.
 */
function mismatches(en, es, path = "", errors = []) {
  const where = path || "(root)";

  if (Array.isArray(en)) {
    if (!Array.isArray(es)) {
      errors.push(`${where}: expected a list`);
      return errors;
    }
    if (en.length !== es.length) {
      errors.push(`${where}: ${en.length} rows in en, ${es.length} in es`);
      return errors;
    }
    en.forEach((item, index) =>
      mismatches(item, es[index], `${where}[${index}]`, errors)
    );
    return errors;
  }

  if (en && typeof en === "object") {
    if (!es || typeof es !== "object" || Array.isArray(es)) {
      errors.push(`${where}: expected an object`);
      return errors;
    }
    for (const key of new Set([...Object.keys(en), ...Object.keys(es)])) {
      if (!(key in en)) errors.push(`${where}.${key}: missing in en`);
      else if (!(key in es)) errors.push(`${where}.${key}: missing in es`);
      else mismatches(en[key], es[key], `${where}.${key}`, errors);
    }
    return errors;
  }

  if (typeof en !== typeof es) {
    errors.push(`${where}: ${typeof en} in en, ${typeof es} in es`);
  }
  return errors;
}

/** Short strings may legitimately match: product names, initials, tags. */
const SHARED_STRINGS = new Set([
  "GitHub",
  "PyPI",
  "Discord",
  "HISTORY.rst",
  "agoras x post",
]);

/**
 * A sentence in English and a sentence in Spanish are never the same sentence,
 * so two identical long strings mean a row was copied and never translated.
 */
const MIN_TRANSLATED_LENGTH = 25;

function untranslated(copyTrees) {
  const found = [];
  for (const [tree, name] of copyTrees) {
    const en = new Map(leaves(tree.en));
    for (const [key, value] of leaves(tree.es)) {
      if (typeof value !== "string" || value.length < MIN_TRANSLATED_LENGTH)
        continue;
      if (SHARED_STRINGS.has(value)) continue;
      if (en.get(key) === value) found.push(`${name}.${key}: still English`);
    }
  }
  return found;
}

const COPY_TREES = [
  [FACTS, "facts"],
  [UI, "ui"],
  [MARKETING, "marketing"],
];

// --- Locale registry --------------------------------------------------------

check("English is the default and keeps the unprefixed paths", () => {
  assert.deepEqual([...LOCALES], ["en", "es"]);
  assert.equal(DEFAULT_LOCALE, "en");
  assert.equal(localePrefix("en"), "");
  assert.equal(homeHref("en"), "/");
  assert.equal(localePrefix("es"), "/es");
  assert.equal(homeHref("es"), "/es/");
});

check("the language control leads to the other published locale", () => {
  assert.equal(otherLocale("en"), "es");
  assert.equal(otherLocale("es"), "en");
  for (const locale of LOCALES) {
    assert.notEqual(otherLocale(locale), locale);
    assert.ok(LOCALES.includes(otherLocale(locale)));
  }
  assert.deepEqual(languageAlternates({ en: "/", es: "/es/" }), {
    en: "/",
    es: "/es/",
    "x-default": "/",
  });
});

check(
  "every locale has a copy of the facts, the chrome and the homepage",
  () => {
    for (const locale of LOCALES) {
      for (const [tree, name] of COPY_TREES) {
        assert.ok(tree[locale], `${name}: no copy for ${locale}`);
      }
    }
    for (const [tree, name] of COPY_TREES) {
      assert.deepEqual(Object.keys(tree).sort(), [...LOCALES].sort(), name);
    }
  }
);

check("Spanish copy has every row English has, in the same order", () => {
  for (const [tree, name] of COPY_TREES) {
    const errors = mismatches(tree.en, tree.es);
    assert.deepEqual(errors.slice(0, 10), [], name);
  }
});

check("page copy is translated, not copied", () => {
  const found = untranslated(COPY_TREES);
  assert.deepEqual(found.slice(0, 10), []);
});

check("every FAQ item is present and translated in both locales", () => {
  for (const locale of LOCALES) {
    const items = MARKETING[locale].faq.items;
    assert.ok(items.length >= 7, `${locale}: missing FAQ rows`);
    for (const item of items) {
      assert.ok(item.question.trim().length > 0);
      assert.ok(item.answer.trim().length > 0);
    }
  }
});

// --- Routes -----------------------------------------------------------------

check("locale homepages are defined inside root layouts, not above one", () => {
  assert.equal(appFiles.includes("layout.tsx"), false);
  assert.equal(appFiles.includes("page.tsx"), false);
  assert.ok(appFiles.includes("(english)/page.tsx"));
  assert.ok(appFiles.includes("es/page.tsx"));
  assert.ok(appFiles.includes("es/changelog/page.tsx"));
});

check("every rendered page route sits under exactly one root layout", () => {
  const pages = appFiles.filter(
    (path) => path.endsWith("/page.tsx") || path === "page.tsx"
  );
  assert.ok(pages.length > 0);
  for (const page of pages) {
    const root = ["(english)/", "es/"].find((prefix) =>
      page.startsWith(prefix)
    );
    assert.ok(root, `${page}: no root layout above it`);
    assert.ok(appFiles.includes(`${root}layout.tsx`), `${root}: no layout`);
  }
});

check("each root layout declares the language it publishes", () => {
  for (const [layout, locale] of [
    ["(english)/layout.tsx", "en"],
    ["es/layout.tsx", "es"],
  ]) {
    const body = source(layout);
    assert.match(body, /<html lang=\{LOCALE\}/, `${layout}: dynamic lang`);
    assert.match(body, new RegExp(`const LOCALE = "${locale}"`), layout);
  }
});

check("API and generated text endpoints stay outside the HTML layouts", () => {
  for (const endpoint of [
    "api/search/route.ts",
    "robots.txt/route.ts",
    "sitemap.ts",
  ]) {
    assert.ok(appFiles.includes(endpoint), `${endpoint}: moved under a layout`);
  }
});

check(
  "the landing pages render the language control and their metadata",
  () => {
    const home = source("components/home-page.tsx");
    assert.match(home, /locale=\{locale\}/);
    assert.match(home, /otherLocale\(locale\)/);
    const en = source("(english)/page.tsx");
    const es = source("es/page.tsx");
    assert.match(en, /locale="en"/);
    assert.match(es, /locale="es"/);
    assert.match(en, /languages: languageAlternates/);
    assert.match(es, /languages: languageAlternates/);
  }
);

check("the language control maps both locales and falls back on docs", () => {
  const body = source("components/language-switch.tsx");
  assert.match(body, /otherLocale\(locale\)/);
  assert.match(body, /availablePaths/);
  assert.match(body, /hrefLang=\{target\}/);
  assert.match(body, /homeHref\(locale\)/);
  assert.match(body, /docs/);
  assert.match(source("components/header.tsx"), /LanguageSwitch/);
  assert.match(source("components/footer.tsx"), /LanguageSwitch/);
});

check("the optional blog is English-only", () => {
  assert.ok(appFiles.some((path) => path.startsWith("(english)/blog/")));
  assert.ok(!appFiles.some((path) => path.startsWith("es/blog")));
});

check("the docs publish both languages from one locale-aware source", () => {
  const docs = rootSource("lib/i18n/docs.ts");
  assert.match(
    docs,
    /hideLocale:\s*"default-locale"/,
    "English must stay unprefixed"
  );
  assert.match(
    docs,
    /parser:\s*"dot"/,
    "translations live beside their source"
  );
  assert.match(docs, /fallbackLanguage:\s*null/, "no English fallback");

  const sourceFile = rootSource("lib/source.ts");
  assert.match(sourceFile, /i18n:\s*docsI18n/, "loader is not locale-aware");
  assert.match(
    sourceFile,
    /docsInventory\(locale/,
    "inventory ignored the locale"
  );

  assert.ok(appFiles.includes("es/docs/[[...slug]]/page.tsx"));
  assert.ok(appFiles.includes("es/docs/layout.tsx"));
  assert.ok(appFiles.includes("(english)/docs/[[...slug]]/page.tsx"));

  const page = source("es/docs/[[...slug]]/page.tsx");
  assert.match(page, /const LOCALE = "es"/, "Spanish route renders English");
  assert.match(page, /<DocsArticle[^>]*locale=\{LOCALE\}/);

  const search = source("api/search/route.ts");
  assert.match(
    search,
    /createFromSource\(source, \{ localeFilter: true \}\)/,
    "search ignores the locale"
  );

  assert.ok(
    existsSync(new URL("../content/docs/index.es.mdx", import.meta.url)),
    "Spanish docs hub page is missing"
  );
});

check("structured data and metadata know the locale", () => {
  const schema = rootSource("lib/structured-data.ts");
  assert.match(schema, /inLanguage:\s*locale/);
  assert.match(schema, /page\.locale \?\? DEFAULT_LOCALE/);
  const docs = source("components/docs-article.tsx");
  assert.match(docs, /languageAlternates/);
  assert.match(docs, /counterpart/);
});

check("the sitemap declares alternates and both homepages", () => {
  const sitemap = rootSource("app/sitemap.ts");
  assert.match(sitemap, /languageAlternates/, "no hreflang");
  assert.match(sitemap, /canonicalUrl\("\/es\/"\)/, "no Spanish homepage");
  assert.match(sitemap, /canonicalUrl\("\/es\/changelog\/"\)/);
  assert.match(sitemap, /source\.getPages\("es"\)/, "no Spanish docs");
});

check("the Spanish tree varies on Accept", () => {
  const config = rootSource("next.config.ts");
  assert.ok(
    config.includes('source: "/es/:path*"'),
    "no Vary on Spanish paths"
  );
  assert.ok(config.includes('key: "Vary"'));
  assert.ok(config.includes('value: "Accept"'));
});

// --- Run --------------------------------------------------------------------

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
  console.error(`\n${failed} of ${checks.length} locale checks failed`);
  process.exit(1);
}

console.log(
  `${checks.length} locale checks pass: ${LOCALES.join(", ")} copy, routes and metadata`
);
