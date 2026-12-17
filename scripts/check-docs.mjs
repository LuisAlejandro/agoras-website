import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, normalize, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = fileURLToPath(new URL("../", import.meta.url));
const docsRoot = join(repoRoot, "content", "docs");
const publicRoot = join(repoRoot, "public");

const errors = [];

if (!existsSync(docsRoot)) {
  console.error("content/docs is missing");
  process.exit(1);
}

/** Posix paths relative to `content/docs`. */
const mdxFiles = new Set();
const translationFiles = new Set();
const allMdxFiles = new Set();
const metaFiles = new Set();

function walkDisk(dir, prefix) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) walkDisk(join(dir, entry.name), rel);
    else if (entry.name.endsWith(".es.mdx")) {
      allMdxFiles.add(rel);
      translationFiles.add(rel);
    } else if (entry.name.endsWith(".mdx")) {
      allMdxFiles.add(rel);
      mdxFiles.add(rel);
    } else if (entry.name === "meta.json") metaFiles.add(rel);
  }
}

walkDisk(docsRoot, "");

function urlFor(file) {
  let slug = file.slice(0, -".mdx".length);
  if (slug === "index" || slug.endsWith("/index")) {
    slug = slug.slice(0, -"index".length).replace(/\/$/, "");
  }
  return slug ? `/docs/${slug}/` : "/docs/";
}

const urls = new Set([...mdxFiles].map(urlFor));

function normalizeDocsUrl(url) {
  let path = url.split(/[?#]/)[0];
  // Spanish docs links resolve to their English source page in this check:
  // every translated page has an English original, and the sidebar itself is
  // still declared from the English tree.
  if (path.startsWith("/es/docs/")) path = path.slice(3);
  if (path === "/docs" || path === "/docs/") return "/docs/";
  if (!path.startsWith("/docs/")) return null;
  return path.endsWith("/") ? path : `${path}/`;
}

function isExternal(url) {
  return /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(url);
}

function absDocs(rel) {
  return join(docsRoot, ...rel.split("/").filter(Boolean));
}

function isDir(rel) {
  if (!rel) return true;
  const abs = absDocs(rel);
  return existsSync(abs) && statSync(abs).isDirectory();
}

/**
 * A public URL such as `/images/credentials/x.png`, or null when it escapes
 * `public/`.
 */
function resolvePublic(urlPath) {
  let pathname = urlPath.split(/[?#]/)[0];
  try {
    pathname = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  if (!pathname.startsWith("/") || pathname.includes("\0")) return null;
  const abs = normalize(join(publicRoot, pathname));
  const fromPublic = relative(publicRoot, abs);
  if (
    fromPublic === "" ||
    fromPublic.startsWith("..") ||
    fromPublic.startsWith(sep)
  ) {
    return null;
  }
  return abs;
}

const LINK = /^(?:external:)?(?:\[[^\]]+])?\[[^\]]+]\((?<url>[^)]+)\)$/;
const SEPARATOR = /^---(?:\[[^\]]+])?.+---$|^---$/;

function classify(item) {
  if (item === "..." || item === "z...a") return { type: "rest" };
  if (SEPARATOR.test(item)) return { type: "separator" };
  const link = LINK.exec(item);
  if (link?.groups?.url) return { type: "link", url: link.groups.url };
  if (item.startsWith("!")) return { type: "exclude", name: item.slice(1) };
  if (item.startsWith("...")) return { type: "extract", name: item.slice(3) };
  return { type: "page", name: item };
}

const declared = new Set();
const walked = new Set();

function checkDocsTarget(url, where) {
  const docsUrl = normalizeDocsUrl(url);
  if (!docsUrl) return;
  if (!urls.has(docsUrl)) errors.push(`${where}: broken docs link ${url}`);
}

function includeName(dir, name, metaRel) {
  if (!name) {
    errors.push(`${metaRel}: invalid pages entry`);
    return;
  }
  const prefix = dir ? `${dir}/${name}` : name;
  const page = `${prefix}.mdx`;
  if (mdxFiles.has(page)) {
    declared.add(page);
    return;
  }
  if (
    mdxFiles.has(`${prefix}/index.mdx`) ||
    metaFiles.has(`${prefix}/meta.json`) ||
    isDir(prefix)
  ) {
    walk(prefix);
    return;
  }
  errors.push(`${metaRel}: missing page or section ${name}`);
}

function declareRest(dir, metaRel, skip) {
  const abs = dir ? absDocs(dir) : docsRoot;
  for (const entry of readdirSync(abs, { withFileTypes: true })) {
    if (entry.name === "meta.json" || skip.has(entry.name)) continue;
    if (entry.isDirectory()) {
      includeName(dir, entry.name, metaRel);
      continue;
    }
    if (!entry.name.endsWith(".mdx") || entry.name.endsWith(".es.mdx"))
      continue;
    const name = entry.name.slice(0, -".mdx".length);
    if (name === "index") {
      declared.add(dir ? `${dir}/index.mdx` : "index.mdx");
      continue;
    }
    if (skip.has(name)) continue;
    includeName(dir, name, metaRel);
  }
}

/**
 * Sidebar completeness, walked from the root `meta.json`.
 *
 * A listed name must be a page or a section. `...` publishes the rest of the
 * folder, `!name` keeps a file out of the sidebar on purpose, and
 * `[label](url)` / `external:[label](url)` are links. Every `.mdx` file still
 * has to be reached from this walk.
 */
function walk(dir) {
  if (walked.has(dir)) return;
  walked.add(dir);

  const metaRel = dir ? `${dir}/meta.json` : "meta.json";
  const isRoot = dir === "";

  if (!isRoot && mdxFiles.has(`${dir}/index.mdx`)) {
    declared.add(`${dir}/index.mdx`);
  }

  if (!metaFiles.has(metaRel)) {
    if (isRoot) {
      errors.push("content/docs/meta.json is missing");
      return;
    }
    declareRest(dir, metaRel, new Set());
    return;
  }

  let meta;
  try {
    meta = JSON.parse(readFileSync(absDocs(metaRel), "utf8"));
  } catch (error) {
    errors.push(`${metaRel}: invalid JSON (${error.message})`);
    return;
  }

  if (meta === null || typeof meta !== "object" || !Array.isArray(meta.pages)) {
    errors.push(`${metaRel}: pages must list every page and section`);
    return;
  }

  const skip = new Set();
  let rest = false;
  for (const item of meta.pages) {
    if (typeof item !== "string" || item.length === 0) {
      errors.push(`${metaRel}: invalid pages entry`);
      continue;
    }
    const kind = classify(item);
    if (kind.type === "rest") {
      rest = true;
      continue;
    }
    if (kind.type === "separator") continue;
    if (kind.type === "link") {
      checkDocsTarget(kind.url, metaRel);
      continue;
    }
    skip.add(kind.name);
    includeName(dir, kind.name, metaRel);
  }
  if (rest) declareRest(dir, metaRel, skip);
}

walk("");

for (const file of mdxFiles) {
  if (!declared.has(file)) errors.push(`${file}: missing sidebar entry`);
}

function frontmatter(body) {
  const match = body.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) return {};
  const lines = match[1].split(/\r?\n/);
  const data = {};
  for (let i = 0; i < lines.length; i += 1) {
    const field = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(lines[i]);
    if (!field) continue;
    let value = field[2].trim();
    if (/^[>|][+-]?$/.test(value)) {
      const folded = value.startsWith(">");
      const block = [];
      let next = i + 1;
      while (next < lines.length && /^(?: {2,}|\t)/.test(lines[next])) {
        block.push(lines[next].trim());
        next += 1;
      }
      i = next - 1;
      value = folded
        ? block.join(" ").replace(/\s+/g, " ").trim()
        : block.join("\n").trim();
    } else if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    data[field[1]] = value;
  }
  return data;
}

function prose(body) {
  return body
    .replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, "")
    .replace(/```[\s\S]*?```/g, "")
    .replace(/~~~[\s\S]*?~~~/g, "")
    .replace(/`[^`\n]*`/g, "");
}

function unwrapTarget(raw) {
  const target = raw.trim();
  if (target.startsWith("<") && target.endsWith(">")) {
    return target.slice(1, -1).trim();
  }
  return target;
}

function checkImage(file, raw) {
  const src = unwrapTarget(raw);
  if (!src) {
    errors.push(`${file}: empty image path`);
    return;
  }
  if (isExternal(src)) return;
  if (!src.startsWith("/")) {
    errors.push(`${file}: image ${src} is not a site path under public/`);
    return;
  }
  const abs = resolvePublic(src);
  if (!abs || !existsSync(abs) || !statSync(abs).isFile()) {
    errors.push(`${file}: missing image ${src}`);
  }
}

function checkLink(file, raw) {
  const url = unwrapTarget(raw);
  if (!url || url.startsWith("#") || isExternal(url)) return;
  const docsUrl = normalizeDocsUrl(url);
  if (docsUrl) {
    if (!urls.has(docsUrl)) errors.push(`${file}: broken docs link ${url}`);
    return;
  }
  if (url.startsWith("/")) return;
  if (!url.startsWith(".")) return;

  const pathOnly = url.split(/[?#]/)[0];
  const base = file.includes("/") ? file.slice(0, file.lastIndexOf("/")) : "";
  const parts = [...(base ? base.split("/") : []), ...pathOnly.split("/")];
  const stack = [];
  for (const part of parts) {
    if (part === "" || part === ".") continue;
    if (part === "..") {
      if (stack.length === 0) {
        errors.push(`${file}: broken docs link ${url}`);
        return;
      }
      stack.pop();
      continue;
    }
    stack.push(part);
  }
  let target = stack.join("/");
  if (target.endsWith(".mdx")) {
    if (!mdxFiles.has(target)) errors.push(`${file}: broken docs link ${url}`);
    return;
  }
  target = target.replace(/\/$/, "");
  const page = target ? `${target}.mdx` : "index.mdx";
  const index = target ? `${target}/index.mdx` : "index.mdx";
  if (!mdxFiles.has(page) && !mdxFiles.has(index)) {
    errors.push(`${file}: broken docs link ${url}`);
  }
}

function requireField(file, data, name) {
  const value = data[name];
  if (typeof value !== "string") {
    errors.push(`${file}: missing ${name}`);
    return;
  }
  if (value.trim().length === 0) errors.push(`${file}: empty ${name}`);
}

const markdownLink =
  /(!?)\[(?:\\.|[^\]])*]\((<[^>]+>|[^)\s]+)(?:\s+"[^"]*")?\)/g;
const attribute =
  /\b(?<attr>href|src)\s*=\s*(?:"(?<double>[^"]+)"|'(?<single>[^']+)')/g;

for (const file of allMdxFiles) {
  const body = readFileSync(absDocs(file), "utf8");
  const data = frontmatter(body);
  requireField(file, data, "title");
  requireField(file, data, "description");

  const text = prose(body);
  for (const match of text.matchAll(markdownLink)) {
    if (match[1] === "!") checkImage(file, match[2]);
    else checkLink(file, match[2]);
  }
  for (const match of text.matchAll(attribute)) {
    const value = match.groups.double ?? match.groups.single;
    if (match.groups.attr === "src") checkImage(file, value);
    else checkLink(file, value);
  }
}

if (errors.length) {
  console.error(errors.slice(0, 40).join("\n"));
  if (errors.length > 40) console.error(`... ${errors.length - 40} more`);
  process.exitCode = 1;
} else {
  console.log(
    `${allMdxFiles.size} docs pages (${translationFiles.size} translated): frontmatter, sidebar, links, and images resolve`
  );
}
