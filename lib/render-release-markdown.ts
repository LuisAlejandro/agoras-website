import { createElement, Fragment, type ReactNode } from "react";
import rehypeSanitize from "rehype-sanitize";
import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";

/**
 * Render a GitHub release body to React.
 *
 * Markdown is parsed, raw HTML is left out (`allowDangerousHtml: false`), and
 * the hast tree is passed through rehype-sanitize's GitHub schema. The same
 * tree is serialized with rehype-stringify (also with raw HTML disabled) and
 * then walked into React elements. Text is escaped by React. Release notes
 * never become an HTML string assigned to the DOM.
 *
 * Relative links resolve against the release tag on GitHub so a note such as
 * `HISTORY.rst` does not point at this website.
 */

const DEFAULT_CONTENT_BASE =
  "https://github.com/LuisAlejandro/agoras/blob/develop/";

const HREF_PROTOCOLS = new Set([
  "http:",
  "https:",
  "mailto:",
  "irc:",
  "ircs:",
  "xmpp:",
]);

const DROP_TAGS = new Set([
  "applet",
  "audio",
  "base",
  "button",
  "canvas",
  "embed",
  "form",
  "frame",
  "frameset",
  "iframe",
  "link",
  "math",
  "meta",
  "noscript",
  "object",
  "script",
  "select",
  "style",
  "svg",
  "template",
  "textarea",
  "video",
]);

const TAGS = [
  "a",
  "b",
  "blockquote",
  "br",
  "code",
  "dd",
  "del",
  "details",
  "div",
  "dl",
  "dt",
  "em",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "hr",
  "i",
  "img",
  "input",
  "ins",
  "kbd",
  "li",
  "ol",
  "p",
  "pre",
  "q",
  "rp",
  "rt",
  "ruby",
  "s",
  "samp",
  "section",
  "span",
  "strong",
  "sub",
  "summary",
  "sup",
  "table",
  "tbody",
  "td",
  "tfoot",
  "th",
  "thead",
  "tr",
  "ul",
  "var",
] as const;

type AllowedTag = (typeof TAGS)[number];

const ALLOWED_TAGS = new Set<string>(TAGS);
const VOID_TAGS = new Set<AllowedTag>(["br", "hr", "img", "input"]);

const CONTROL = /[\u0000-\u001F\u007F]/;
const SAFE_ID = /^user-content-[A-Za-z0-9][A-Za-z0-9_.:-]{0,120}$/;
const FRAGMENT = /^#[A-Za-z0-9_.:~%-]{0,200}$/;

type HastElement = {
  type: "element";
  tagName: string;
  properties?: Record<string, unknown>;
  children?: unknown[];
};

type HastRoot = {
  type: "root";
  children: unknown[];
};

type ElementProps = {
  key: string;
  className?: string;
  id?: string;
  title?: string;
  href?: string;
  rel?: string;
  target?: string;
  src?: string;
  alt?: string;
  cite?: string;
  open?: boolean;
  start?: number;
  type?: "checkbox";
  disabled?: boolean;
  readOnly?: boolean;
  defaultChecked?: boolean;
  "aria-label"?: string;
  "aria-describedby"?: string;
  "aria-labelledby"?: string;
};

export type RenderReleaseMarkdownOptions = {
  /** Absolute GitHub blob URL used to resolve relative links. Trailing slash. */
  contentBase?: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isHastRoot(value: unknown): value is HastRoot {
  return (
    isRecord(value) && value.type === "root" && Array.isArray(value.children)
  );
}

function isHastElement(value: unknown): value is HastElement {
  return (
    isRecord(value) &&
    value.type === "element" &&
    typeof value.tagName === "string"
  );
}

function isHastText(value: unknown): value is { type: "text"; value: string } {
  return (
    isRecord(value) && value.type === "text" && typeof value.value === "string"
  );
}

function contentBaseUrl(value: string | undefined): URL {
  const fallback = new URL(DEFAULT_CONTENT_BASE);
  if (!value) return fallback;
  try {
    const url = new URL(value);
    if (
      url.protocol === "https:" &&
      url.hostname === "github.com" &&
      url.port === "" &&
      url.username === "" &&
      url.password === "" &&
      url.pathname.startsWith("/LuisAlejandro/agoras/")
    ) {
      return url;
    }
  } catch {
    return fallback;
  }
  return fallback;
}

function assetBase(contentBase: URL): URL {
  const asset = new URL(contentBase.href);
  asset.pathname = asset.pathname.replace("/blob/", "/raw/");
  return asset;
}

function safeHref(
  value: unknown,
  base: URL
): { href: string; external: boolean } | null {
  if (typeof value !== "string") return null;
  const raw = value.trim();
  if (raw.length === 0 || raw.length > 2048) return null;
  if (raw.startsWith("//") || raw.includes("\\") || CONTROL.test(raw)) {
    return null;
  }
  if (raw.startsWith("#")) {
    return FRAGMENT.test(raw) ? { href: raw, external: false } : null;
  }

  let url: URL;
  try {
    url = new URL(raw, base);
  } catch {
    return null;
  }
  if (url.username !== "" || url.password !== "") return null;
  if (!HREF_PROTOCOLS.has(url.protocol)) return null;

  return {
    href: url.href,
    external: url.protocol === "http:" || url.protocol === "https:",
  };
}

function safeHttpUrl(value: unknown, base: URL): string | null {
  const link = safeHref(value, base);
  if (!link?.external) return null;
  try {
    const url = new URL(link.href);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.href;
  } catch {
    return null;
  }
}

function safeText(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const text = value.trim();
  if (text.length === 0 || text.length > max || CONTROL.test(text)) return null;
  return text;
}

function safeId(value: unknown): string | null {
  if (typeof value !== "string" || !SAFE_ID.test(value)) return null;
  return value;
}

function safeIdList(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const ids = value.split(/\s+/).filter(Boolean);
  if (ids.length === 0 || ids.length > 20) return null;
  if (!ids.every((id) => SAFE_ID.test(id))) return null;
  return ids.join(" ");
}

function altText(value: unknown): string {
  if (typeof value !== "string") return "";
  if (value.length > 1000 || CONTROL.test(value)) return "";
  return value;
}

function classTokens(value: unknown): string[] {
  if (typeof value === "string") return value.split(/\s+/).filter(Boolean);
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

function isAllowedClass(tag: string, token: string): boolean {
  if (token.length === 0 || token.length > 64) return false;
  if (tag === "code" && /^language-[A-Za-z0-9_+-]+$/.test(token)) return true;
  if ((tag === "ol" || tag === "ul") && token === "contains-task-list") {
    return true;
  }
  if (tag === "li" && token === "task-list-item") return true;
  if (tag === "h2" && token === "sr-only") return true;
  if (tag === "a" && token === "data-footnote-backref") return true;
  if (tag === "section" && token === "footnotes") return true;
  return false;
}

function allowedClasses(tag: string, value: unknown): string | undefined {
  const tokens = classTokens(value).filter((token) =>
    isAllowedClass(tag, token)
  );
  if (tokens.length === 0) return undefined;
  return tokens.join(" ");
}

function boundedInt(value: unknown, min: number, max: number): number | null {
  const number =
    typeof value === "number"
      ? value
      : typeof value === "string" && /^[0-9]+$/.test(value)
        ? Number(value)
        : Number.NaN;
  if (!Number.isInteger(number) || number < min || number > max) return null;
  return number;
}

function mapTag(tagName: string): AllowedTag | "drop" | "unwrap" {
  if (DROP_TAGS.has(tagName)) return "drop";
  if (tagName === "strike") return "s";
  if (tagName === "tt") return "code";
  if (tagName === "h1" || tagName === "h2") return "h3";
  if (tagName === "h3") return "h4";
  if (tagName === "h4") return "h5";
  if (tagName === "h5" || tagName === "h6") return "h6";
  if (ALLOWED_TAGS.has(tagName)) return tagName as AllowedTag;
  return "unwrap";
}

function element(
  tag: AllowedTag,
  props: ElementProps,
  children?: ReactNode[]
): ReactNode {
  if (children === undefined || VOID_TAGS.has(tag)) {
    return createElement(tag, props as never);
  }
  return createElement(tag, props as never, ...children);
}

function commonProps(
  properties: Record<string, unknown> | undefined,
  originalTag: string,
  key: string
): ElementProps {
  const props: ElementProps = { key };
  if (!properties) return props;

  const className = allowedClasses(originalTag, properties.className);
  if (className) props.className = className;

  const id = safeId(properties.id);
  if (id) props.id = id;

  const title = safeText(properties.title, 300);
  if (title) props.title = title;

  const ariaLabel = safeText(properties.ariaLabel, 300);
  if (ariaLabel) props["aria-label"] = ariaLabel;

  const describedBy = safeIdList(properties.ariaDescribedBy);
  if (describedBy) props["aria-describedby"] = describedBy;

  const labelledBy = safeIdList(properties.ariaLabelledBy);
  if (labelledBy) props["aria-labelledby"] = labelledBy;

  return props;
}

function renderChildren(
  children: unknown[] | undefined,
  base: URL,
  prefix: string
): ReactNode[] {
  if (!children) return [];
  const nodes: ReactNode[] = [];
  children.forEach((child, index) => {
    const node = renderNode(child, base, `${prefix}.${index}`);
    if (node !== null && node !== undefined && node !== false) nodes.push(node);
  });
  return nodes;
}

function renderCheckbox(
  properties: Record<string, unknown> | undefined,
  key: string
): ReactNode {
  if (properties?.type !== "checkbox") return null;
  return element("input", {
    key,
    type: "checkbox",
    disabled: true,
    readOnly: true,
    defaultChecked: properties.checked === true,
  });
}

function renderImage(
  properties: Record<string, unknown> | undefined,
  base: URL,
  key: string
): ReactNode {
  if (!properties) return null;
  const src = safeHttpUrl(properties.src, assetBase(base));
  if (!src) return null;
  const props = commonProps(properties, "img", key);
  props.src = src;
  props.alt = altText(properties.alt);
  return element("img", props);
}

function renderLink(node: HastElement, base: URL, key: string): ReactNode {
  const properties = isRecord(node.properties) ? node.properties : undefined;
  const link = safeHref(properties?.href, base);
  const children = renderChildren(node.children, base, key);
  if (!link) {
    if (children.length === 0) return null;
    return createElement(Fragment, { key }, ...children);
  }

  const props = commonProps(properties, "a", key);
  props.href = link.href;
  if (link.external) {
    props.target = "_blank";
    props.rel = "noopener noreferrer";
    children.push(
      createElement(
        "span",
        { key: `${key}.tab`, className: "sr-only" },
        " (opens in a new tab)"
      )
    );
  }
  if (children.length === 0) {
    children.push(createElement(Fragment, { key: `${key}.label` }, link.href));
  }
  return element("a", props, children);
}

function renderElement(node: HastElement, base: URL, key: string): ReactNode {
  if (DROP_TAGS.has(node.tagName)) return null;

  const properties = isRecord(node.properties) ? node.properties : undefined;
  const tag = mapTag(node.tagName);
  if (tag === "drop") return null;
  if (tag === "unwrap") {
    const children = renderChildren(node.children, base, key);
    if (children.length === 0) return null;
    return createElement(Fragment, { key }, ...children);
  }
  if (tag === "input") return renderCheckbox(properties, key);
  if (tag === "img") return renderImage(properties, base, key);
  if (tag === "a") return renderLink(node, base, key);

  const children = renderChildren(node.children, base, key);
  const props = commonProps(properties, node.tagName, key);

  if (tag === "ol" && properties) {
    const start = boundedInt(properties.start, 1, 100_000);
    if (start !== null && start !== 1) props.start = start;
  }
  if (
    tag === "details" &&
    (properties?.open === true || properties?.open === "")
  ) {
    props.open = true;
  }
  if (
    properties &&
    (tag === "blockquote" || tag === "q" || tag === "del" || tag === "ins")
  ) {
    const cite = safeHttpUrl(properties.cite, base);
    if (cite) props.cite = cite;
  }

  if (tag === "table") {
    return createElement(
      "div",
      { key, className: "release-table" },
      element(tag, { ...props, key: `${key}.table` }, children)
    );
  }

  return element(tag, props, children);
}

function renderNode(node: unknown, base: URL, key: string): ReactNode {
  if (isHastText(node)) {
    if (node.value.length === 0) return null;
    return createElement(Fragment, { key }, node.value);
  }
  if (isRecord(node) && node.type === "raw") return null;
  if (!isHastElement(node)) return null;
  return renderElement(node, base, key);
}

async function sanitizedTree(markdown: string): Promise<HastRoot | null> {
  const processor = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype, { allowDangerousHtml: false })
    .use(rehypeSanitize)
    .use(rehypeStringify, { allowDangerousHtml: false });

  const tree = await processor.run(processor.parse(markdown));
  if (!isHastRoot(tree)) return null;
  processor.stringify(tree);
  return tree;
}

export async function renderReleaseMarkdown(
  markdown: string,
  options: RenderReleaseMarkdownOptions = {}
): Promise<ReactNode> {
  if (markdown.trim().length === 0) return null;

  try {
    const tree = await sanitizedTree(markdown);
    if (!tree) return null;
    const base = contentBaseUrl(options.contentBase);
    const nodes = renderChildren(tree.children, base, "n");
    if (nodes.length === 0) return null;
    if (nodes.length === 1) return nodes[0];
    return createElement(Fragment, null, ...nodes);
  } catch {
    return null;
  }
}
