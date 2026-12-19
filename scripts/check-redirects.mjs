import { readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = fileURLToPath(new URL("../", import.meta.url));
const docsRoot = join(repoRoot, "content", "docs");

const baseArg =
  process.argv[2] ?? process.env.BASE_URL ?? "http://localhost:3200";
let baseUrl;
try {
  baseUrl = new URL(baseArg);
} catch {
  console.error(`Invalid base URL: ${baseArg}`);
  process.exit(1);
}

const REFERENCE = "https://reference.agoras.dev";
const REPO = "https://github.com/LuisAlejandro/agoras/blob/develop";
const VERSIONS = ["latest", "stable", "3.0.0", "2.0.0"];

function walkDocs(dir, prefix) {
  const slugs = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory())
      slugs.push(...walkDocs(join(dir, entry.name), rel));
    else if (entry.name.endsWith(".mdx") && !entry.name.endsWith(".es.mdx")) {
      slugs.push(rel.slice(0, -".mdx".length));
    }
  }
  return slugs;
}

function docsDestination(slug) {
  if (slug === "index") return "/";
  const trimmed = slug.replace(/\/index$/, "");
  return trimmed ? `/docs/${trimmed}/` : "/docs/";
}

/** Legacy path -> expected destination (relative local path or absolute URL). */
const cases = new Map();
function add(source, expected) {
  cases.set(source, expected);
}

// Landing, version roots, and RTD index pages.
for (const source of [
  "/en",
  "/en/",
  "/en/latest",
  "/en/latest/",
  "/en/stable",
  "/en/stable/",
  "/en/latest/index.html",
  "/en/stable/index.html",
  "/en/3.0.0/index.html",
  "/index.html",
]) {
  add(source, "/");
}

// Contents hub.
for (const source of [
  "/contents.html",
  ...VERSIONS.map((version) => `/en/${version}/contents.html`),
]) {
  add(source, "/docs/");
}

// API reference stays on Sphinx under reference.agoras.dev.
for (const source of [
  "/api.html",
  ...VERSIONS.map((version) => `/en/${version}/api.html`),
]) {
  add(source, `${REFERENCE}/en/latest/api.html`);
}

for (const slug of ["cli", "core", "platforms"]) {
  for (const version of VERSIONS) {
    add(
      `/en/${version}/api/${slug}.html`,
      `${REFERENCE}/en/latest/api/${slug}.html`
    );
  }
  add(`/api/${slug}.html`, `${REFERENCE}/en/latest/api/${slug}.html`);
}

add("/docs/api", `${REFERENCE}/`);
add("/docs/api/", `${REFERENCE}/`);

// Sphinx index pages.
for (const page of ["genindex", "py-modindex"]) {
  for (const version of VERSIONS) {
    add(`/en/${version}/${page}.html`, `${REFERENCE}/en/latest/${page}.html`);
  }
  add(`/${page}.html`, `${REFERENCE}/en/latest/${page}.html`);
}

// History and project metadata pages.
for (const version of VERSIONS) {
  add(`/en/${version}/history.html`, "/changelog/");
  add(`/en/${version}/contributing.html`, `${REPO}/CONTRIBUTING.rst`);
  add(`/en/${version}/authors.html`, `${REPO}/AUTHORS.rst`);
  add(`/en/${version}/maintainer.html`, `${REPO}/MAINTAINER.rst`);
  add(`/en/${version}/search.html`, "/docs/");
}
add("/history.html", "/changelog/");
add("/contributing.html", `${REPO}/CONTRIBUTING.rst`);
add("/authors.html", `${REPO}/AUTHORS.rst`);
add("/maintainer.html", `${REPO}/MAINTAINER.rst`);
add("/search.html", "/docs/");

// Migration guide index.
for (const version of VERSIONS) {
  add(`/en/${version}/migration/index.html`, "/docs/migration/");
  add(`/en/${version}/migration/`, "/docs/migration/");
  add(`/en/${version}/migration`, "/docs/migration/");
}
add("/migration/index.html", "/docs/migration/");
add("/migration", "/docs/migration/");

// Renamed docs and the paths produced by the previous generic redirect.
for (const prefix of ["", "credentials/"]) {
  const target = `/docs/${prefix}x/`;
  for (const version of VERSIONS) {
    add(`/en/${version}/${prefix}twitter.html`, target);
  }
  add(`/docs/${prefix}twitter`, target);
  add(`/docs/${prefix}twitter/`, target);
}

for (const slug of ["agoras/common/logger", "agoras/cli/registry"]) {
  for (const version of VERSIONS) {
    add(
      `/en/${version}/_modules/${slug}.html`,
      `${REFERENCE}/en/latest/_modules/${slug}.html`
    );
  }
}

// Every migrated doc page, versioned and unversioned.
const slugs = walkDocs(docsRoot, "").sort();
for (const slug of slugs) {
  const destination = docsDestination(slug);
  for (const version of VERSIONS) {
    add(`/en/${version}/${slug}.html`, destination);
  }
  add(`/${slug}.html`, destination);
}

const normalRoutes = ["/", "/docs/", "/changelog/", "/api/search"];

const failures = [];
const localStatusCache = new Map();

async function fetchManual(pathOrUrl) {
  const response = await fetch(new URL(pathOrUrl, baseUrl), {
    redirect: "manual",
    headers: { accept: "text/html,application/json;q=0.9,*/*;q=0.8" },
  });
  await response.arrayBuffer();
  return response;
}

function describeDestination(value) {
  return value ?? "(none)";
}

async function checkRedirect(source, expected) {
  let response;
  try {
    response = await fetchManual(source);
  } catch (error) {
    failures.push(`${source}: request failed (${error.message})`);
    return;
  }

  if (response.status !== 301 && response.status !== 308) {
    failures.push(
      `${source}: expected 301/308, got ${response.status} (location ${describeDestination(
        response.headers.get("location")
      )})`
    );
    return;
  }

  const location = response.headers.get("location");
  if (!location) {
    failures.push(`${source}: redirect ${response.status} has no Location`);
    return;
  }

  const actual = new URL(location, baseUrl);
  const expectedUrl = new URL(expected, baseUrl);
  if (actual.href !== expectedUrl.href) {
    failures.push(
      `${source}: expected location ${expectedUrl.href}, got ${actual.href}`
    );
    return;
  }

  if (expectedUrl.origin !== baseUrl.origin) return;

  const targetPath = `${expectedUrl.pathname}${expectedUrl.search}`;
  let targetStatus = localStatusCache.get(targetPath);
  if (targetStatus === undefined) {
    try {
      const target = await fetchManual(targetPath);
      targetStatus = target.status;
    } catch (error) {
      failures.push(
        `${source}: destination ${targetPath} request failed (${error.message})`
      );
      return;
    }
    localStatusCache.set(targetPath, targetStatus);
  }

  if (targetStatus !== 200) {
    failures.push(
      `${source}: redirected to ${targetPath} which returned ${targetStatus} (expected 200 in one hop)`
    );
  }
}

async function checkNormal(route) {
  let response;
  try {
    response = await fetchManual(route);
  } catch (error) {
    failures.push(`${route}: request failed (${error.message})`);
    return;
  }
  if (response.status !== 200) {
    failures.push(
      `${route}: expected 200, got ${response.status} (location ${describeDestination(
        response.headers.get("location")
      )})`
    );
  }
}

for (const [source, expected] of cases) {
  await checkRedirect(source, expected);
}

for (const route of normalRoutes) {
  await checkNormal(route);
}

if (failures.length > 0) {
  console.error(
    `${failures.length} redirect check${failures.length === 1 ? "" : "s"} failed against ${baseUrl.origin}:`
  );
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exitCode = 1;
} else {
  console.log(
    `Checked ${cases.size} legacy URLs and ${normalRoutes.length} normal routes against ${baseUrl.origin}: all passed.`
  );
}
