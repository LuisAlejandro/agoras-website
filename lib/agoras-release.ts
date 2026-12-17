import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/locale";
import { REPO_URL } from "@/lib/site";

/**
 * Published releases of LuisAlejandro/agoras, read from the GitHub API.
 *
 * The repository is public, so an anonymous request is enough. When
 * `GITHUB_TOKEN` is set it is sent as a bearer token, which keeps CI and
 * Netlify off the unauthenticated hourly limit. A successful lookup is reused
 * for 12 hours; a deploy refreshes it sooner. Any failure — network, timeout,
 * rate limit, or a body that is not a release — returns null or an empty list
 * so prerender still succeeds and the page can link to GitHub instead.
 */

export type AgorasRelease = {
  version: string;
  /** ISO-8601 timestamp, or "" when GitHub did not provide one. */
  publishedAt: string;
  url: string;
  body: string;
  prerelease: boolean;
};

/** Twelve hours. */
const REVALIDATE_SECONDS = 43200;
const REQUEST_TIMEOUT_MS = 15_000;
const MAX_RELEASE_PAGES = 10;
const RELEASES_PATH = releasesPath();
const LATEST_RELEASE_URL = `https://api.github.com${RELEASES_PATH}/latest`;
const RELEASE_LIST_URL = `https://api.github.com${RELEASES_PATH}?per_page=100`;

const RELEASE_DATE_LOCALES: Record<Locale, string> = {
  en: "en-US",
  es: "es-ES",
};

const RELEASE_DATES: Record<Locale, Intl.DateTimeFormat> = {
  en: new Intl.DateTimeFormat(RELEASE_DATE_LOCALES.en, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }),
  es: new Intl.DateTimeFormat(RELEASE_DATE_LOCALES.es, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }),
};

function releasesPath(): string {
  const fallback = "/repos/LuisAlejandro/agoras/releases";
  const prefix = "https://github.com/";
  if (!REPO_URL.startsWith(prefix)) return fallback;

  try {
    const repoApi = new URL(
      `https://api.github.com/repos/${REPO_URL.slice(prefix.length).replace(/\/$/, "")}`
    );
    if (
      repoApi.protocol !== "https:" ||
      repoApi.hostname !== "api.github.com"
    ) {
      return fallback;
    }
    if (
      repoApi.username !== "" ||
      repoApi.password !== "" ||
      repoApi.port !== ""
    ) {
      return fallback;
    }
    return `${repoApi.pathname}/releases`;
  } catch {
    return fallback;
  }
}

function githubHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "agoras-website",
  };
  const token = process.env.GITHUB_TOKEN;
  if (typeof token === "string" && token.length > 0 && !/[\r\n]/.test(token)) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function fetchGithub(url: string): Promise<Response | null> {
  try {
    const response = await fetch(url, {
      headers: githubHeaders(),
      redirect: "manual",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (!response.ok) return null;
    return response;
  } catch {
    return null;
  }
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }
  return value as Record<string, unknown>;
}

function isReleaseUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      url.hostname === "github.com" &&
      url.port === "" &&
      url.username === "" &&
      url.password === "" &&
      url.pathname.startsWith("/LuisAlejandro/agoras/releases/")
    );
  } catch {
    return false;
  }
}

function parseRelease(value: unknown): AgorasRelease | null {
  const release = asRecord(value);
  if (!release || release.draft === true) return null;

  const version =
    typeof release.tag_name === "string" ? release.tag_name.trim() : "";
  if (
    version.length === 0 ||
    version.length > 200 ||
    /[\u0000-\u001F\u007F]/.test(version)
  ) {
    return null;
  }

  const url = release.html_url;
  if (typeof url !== "string" || !isReleaseUrl(url)) return null;

  const publishedAt =
    typeof release.published_at === "string"
      ? release.published_at
      : typeof release.created_at === "string"
        ? release.created_at
        : "";

  return {
    version,
    publishedAt,
    url,
    body: typeof release.body === "string" ? release.body : "",
    prerelease: release.prerelease === true,
  };
}

function isReleasesCollection(url: URL): boolean {
  if (url.protocol !== "https:" || url.hostname !== "api.github.com") {
    return false;
  }
  if (url.port !== "" || url.username !== "" || url.password !== "") {
    return false;
  }
  if (url.pathname === RELEASES_PATH) return true;
  return /^\/repositories\/\d+\/releases$/.test(url.pathname);
}

/**
 * The next page of `GET /repos/{owner}/{repo}/releases`, or null when the
 * Link header is missing or points anywhere other than that collection.
 */
function nextReleasesUrl(header: string | null): string | null {
  if (!header || header.length > 8192) return null;

  for (const part of header.split(",")) {
    const isNext = part.includes('rel="next"') || part.includes("rel='next'");
    if (!isNext) continue;

    const start = part.indexOf("<");
    const end = part.indexOf(">");
    if (start === -1 || end <= start) return null;

    try {
      const url = new URL(part.slice(start + 1, end).trim());
      if (!isReleasesCollection(url)) return null;
      return url.href;
    } catch {
      return null;
    }
  }

  return null;
}

export function formatReleaseDate(
  iso: string,
  locale: Locale = DEFAULT_LOCALE
): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return RELEASE_DATES[locale].format(date);
}

/** ISO timestamp for a `<time dateTime>`, or "" when `iso` is not a date. */
export function releaseDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString();
}

export function releaseContentBase(version: string): string {
  return `https://github.com/LuisAlejandro/agoras/blob/${encodeURIComponent(version)}/`;
}

/**
 * Latest stable release. Prereleases and drafts are not returned; `/releases/latest`
 * already skips them, and the parsed payload is checked again.
 */
export async function getLatestRelease(): Promise<AgorasRelease | null> {
  const response = await fetchGithub(LATEST_RELEASE_URL);
  if (!response) return null;

  try {
    const release = parseRelease(await response.json());
    if (!release || release.prerelease) return null;
    return release;
  } catch {
    return null;
  }
}

/**
 * Published releases, newest first, including prereleases and excluding drafts.
 * Later pages come from GitHub's Link header. A failure on the first page
 * returns []; a failure after that returns the pages already read.
 */
export async function getReleases(): Promise<AgorasRelease[]> {
  const releases: AgorasRelease[] = [];
  const seenPages = new Set<string>();
  const seenUrls = new Set<string>();
  let url: string | null = RELEASE_LIST_URL;

  for (let page = 0; page < MAX_RELEASE_PAGES && url; page += 1) {
    if (seenPages.has(url)) break;
    seenPages.add(url);

    const response = await fetchGithub(url);
    if (!response) return page === 0 ? [] : releases;

    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      return page === 0 ? [] : releases;
    }
    if (!Array.isArray(payload)) return page === 0 ? [] : releases;

    for (const item of payload) {
      const release = parseRelease(item);
      if (!release || seenUrls.has(release.url)) continue;
      seenUrls.add(release.url);
      releases.push(release);
    }

    url = nextReleasesUrl(response.headers.get("link"));
  }

  return releases;
}
