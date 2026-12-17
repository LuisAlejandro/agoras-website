import { execFile } from "node:child_process";
import { resolve } from "node:path";
import { promisify } from "node:util";
import { defineConfig, defineDocs } from "fumadocs-mdx/config";

const run = promisify(execFile);

/**
 * Modification time from Git history, for each docs page.
 *
 * The collection's built-in `lastModified: true` shells out to `git` and dies
 * when the binary is absent — which it is in the dev container, where the build
 * is otherwise expected to pass. This does the same lookup and returns
 * `undefined` when Git is missing or the file is uncommitted, so a checkout
 * without history costs a date instead of a build.
 */
const gitAvailable = { value: true as boolean };
const mtimes = new Map<string, Date | undefined>();

async function lastModifiedFromGit(
  filePath: string
): Promise<Date | undefined> {
  if (!gitAvailable.value) return undefined;

  const absolute = resolve(process.cwd(), filePath);
  if (mtimes.has(absolute)) return mtimes.get(absolute);

  try {
    const { stdout } = await run(
      "git",
      ["log", "-1", "--format=%cI", "--", absolute],
      { cwd: process.cwd() }
    );
    const stamp = stdout.trim();
    const date = stamp ? new Date(stamp) : undefined;
    const value = date && !Number.isNaN(date.getTime()) ? date : undefined;
    mtimes.set(absolute, value);
    return value;
  } catch {
    // No Git binary here. Stop trying, and omit every date.
    gitAvailable.value = false;
    return undefined;
  }
}

/**
 * The documentation lives in this app. Fumadocs compiles `content/docs` into
 * the same Next build Netlify already deploys.
 */
export const docs = defineDocs({
  dir: "content/docs",
  docs: {
    // Exposes the processed Markdown of each page so later discovery surfaces
    // can read the same text a reader gets, rather than a second copy.
    postprocess: { includeProcessedMarkdown: true },
    lastModified: lastModifiedFromGit,
  },
});

export default defineConfig();
