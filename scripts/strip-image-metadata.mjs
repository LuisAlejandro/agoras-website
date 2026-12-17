/**
 * Strip metadata from the credential screenshots under
 * `public/images/credentials`.
 *
 * Camera and screenshot tools leave EXIF, IPTC, XMP and colour profiles behind,
 * which can carry author names, window titles, capture paths and timestamps
 * into a published page. Re-encoding drops them. Files without metadata are
 * still recompressed losslessly when that makes them smaller.
 *
 * Manual only: `node scripts/strip-image-metadata.mjs`. It is never part of
 * `build`, because it rewrites files in place and needs a full `sharp` install.
 */

import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.join(process.cwd(), "public", "images", "credentials");
const RASTER = new Set([".png", ".jpg", ".jpeg", ".webp"]);

async function collect(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collect(full)));
      continue;
    }
    if (RASTER.has(path.extname(entry.name).toLowerCase())) files.push(full);
  }

  return files;
}

async function reencode(input, extension, metadata, hasMetadata) {
  // `rotate()` with no argument bakes the EXIF orientation into the pixels
  // before the tag is discarded, so a rotated photo is not left sideways.
  let pipeline = sharp(input, { failOn: "none" }).rotate();

  if (extension === ".png") {
    pipeline = pipeline.png({ compressionLevel: 9, adaptiveFiltering: true });
  } else if (extension === ".webp") {
    pipeline = pipeline.webp({ quality: 90 });
  } else {
    pipeline = pipeline.jpeg({ quality: 85, mozjpeg: true });
  }

  const output = await pipeline.toBuffer();

  // Always rewrite files that carry metadata so the tags cannot survive.
  // Otherwise only replace the file when lossless compression helps.
  if (!hasMetadata && output.length >= input.length) return null;
  if (output.equals(input)) return null;
  return output;
}

async function stripMetadata(file) {
  const input = await readFile(file);
  const extension = path.extname(file).toLowerCase();
  const metadata = await sharp(input, { failOn: "none" }).metadata();

  const hasMetadata = Boolean(
    metadata.exif ||
    metadata.icc ||
    metadata.iptc ||
    metadata.xmp ||
    (metadata.orientation && metadata.orientation !== 1)
  );

  const output = await reencode(input, extension, metadata, hasMetadata);
  if (!output) return hasMetadata ? "unchanged" : false;

  await writeFile(file, output);
  if (hasMetadata) return "metadata";
  return "compressed";
}

async function main() {
  if (process.env.CI || process.env.NETLIFY) {
    console.log("strip-image-metadata: skipped in CI/Netlify");
    return;
  }

  let files;
  try {
    files = await collect(ROOT);
  } catch {
    console.log("strip-image-metadata: no public/images/credentials directory");
    return;
  }

  if (files.length === 0) {
    console.log("strip-image-metadata: no raster files found");
    return;
  }

  let cleaned = 0;
  let compressed = 0;
  for (const file of files) {
    const result = await stripMetadata(file);
    if (result === "metadata") {
      cleaned += 1;
      console.log(
        `strip-image-metadata: stripped ${path.relative(process.cwd(), file)}`
      );
    } else if (result === "compressed") {
      compressed += 1;
      console.log(
        `strip-image-metadata: compressed ${path.relative(process.cwd(), file)}`
      );
    } else if (result === "unchanged") {
      console.log(
        `strip-image-metadata: unchanged ${path.relative(process.cwd(), file)}`
      );
    }
  }

  console.log(
    `strip-image-metadata: scanned ${files.length} file(s), stripped metadata from ${cleaned}, compressed ${compressed}`
  );
}

main().catch((error) => {
  console.error("strip-image-metadata: failed", error);
  process.exit(1);
});
