/**
 * Generate resized WebP variants and metadata for every list image.
 *
 *   bun run images
 *
 * Runs automatically before `dev` and `build`. Covers two kinds of source:
 *
 *  - local images in public/images/items/ (keyed by file name)
 *  - remote images referenced by src/data/lists/*.ts (keyed by a URL hash),
 *    downloaded once into .cache/remote-images/
 *
 * Output:
 *  - public/images/generated/<size>/<key>.webp (gitignored), regenerated only
 *    when the source is newer
 *  - src/generated/imageMeta.ts (gitignored): per-src size, a vivid color and
 *    a tiny blur-up preview. Use `imageVariant()` / `imageMeta()` from
 *    src/utils/imageVariant.ts to read it.
 *
 * A remote image that can't be downloaded is skipped with a warning; the app
 * then falls back to its original URL.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { extname, join, parse, resolve } from "node:path";
import sharp from "sharp";
import { IMAGE_SIZES, type ImageMeta } from "../src/utils/imageSizes";
import type { YearList } from "../src/types/YearList";

const root = resolve(import.meta.dirname, "..");
const sourceDir = join(root, "public/images/items");
const listsDir = join(root, "src/data/lists");
const cacheDir = join(root, ".cache/remote-images");
const outDir = join(root, "public/images/generated");
const metaFile = join(root, "src/generated/imageMeta.ts");
const SOURCE_EXT = /\.(jpe?g|png|webp)$/i;
const REMOTE = /^https?:\/\//i;

interface Source {
  /** The src as written in the list data */
  src: string;
  key: string;
  /** Local file to read */
  file: string;
}

// --- Collect sources ------------------------------------------------------

const sources: Source[] = readdirSync(sourceDir)
  .filter((f) => SOURCE_EXT.test(f))
  .map((f) => ({ src: `/images/items/${f}`, key: parse(f).name, file: join(sourceDir, f) }));

const remoteUrls = new Set<string>();
for (const f of readdirSync(listsDir).filter((f) => /^\d{4}\.ts$/.test(f))) {
  const list: YearList = (await import(join(listsDir, f))).default;
  for (const item of list.items) {
    for (const src of [item.cover_image, ...item.sample_images]) {
      if (REMOTE.test(src)) remoteUrls.add(src);
    }
  }
}

mkdirSync(cacheDir, { recursive: true });
let downloaded = 0;
const remoteSources = await Promise.all(
  [...remoteUrls].map(async (url): Promise<Source | null> => {
    const key = `r-${createHash("sha1").update(url).digest("hex").slice(0, 12)}`;
    const ext = extname(new URL(url).pathname).toLowerCase() || ".img";
    const file = join(cacheDir, key + ext);
    if (!existsSync(file)) {
      try {
        const res = await fetch(url, { signal: AbortSignal.timeout(20_000) });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        writeFileSync(file, Buffer.from(await res.arrayBuffer()));
        downloaded++;
      } catch (err) {
        console.warn(`images: skipping ${url} (${(err as Error).message})`);
        return null;
      }
    }
    return { src: url, key, file };
  }),
);
sources.push(...remoteSources.filter((s): s is Source => s !== null));

// --- Variants -------------------------------------------------------------

const expected = new Set(sources.map((s) => `${s.key}.webp`));
let written = 0;

for (const [size, width] of Object.entries(IMAGE_SIZES)) {
  const dir = join(outDir, size);
  mkdirSync(dir, { recursive: true });

  await Promise.all(
    sources.map(async ({ file, key }) => {
      const dest = join(dir, `${key}.webp`);
      if (existsSync(dest) && statSync(dest).mtimeMs >= statSync(file).mtimeMs) return;
      await sharp(file)
        .rotate()
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: size === "lg" ? 80 : 78 })
        .toFile(dest);
      written++;
    }),
  );

  // Drop variants whose source image was removed or renamed
  for (const f of readdirSync(dir)) {
    if (!expected.has(f)) rmSync(join(dir, f));
  }
}

// --- Metadata -------------------------------------------------------------

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h / 6, s, l];
}

function hslToHex(h: number, s: number, l: number): string {
  const f = (n: number) => {
    const k = (n + h * 12) % 12;
    const a = s * Math.min(l, 1 - l);
    const c = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(c * 255).toString(16).padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

/**
 * The most prominent *vivid* color: pixels are bucketed and each bucket is
 * scored by count × saturation, favoring mid lightness, so a cover's black
 * linework and white margins don't win. The result is nudged into a range
 * that reads as a glow on the dark UI.
 */
async function vividColor(file: string): Promise<string> {
  const { data } = await sharp(file)
    .rotate()
    .resize(48, 48, { fit: "cover" })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const buckets = new Map<number, { score: number; r: number; g: number; b: number; n: number }>();
  let sumR = 0, sumG = 0, sumB = 0;
  for (let i = 0; i < data.length; i += 3) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    sumR += r; sumG += g; sumB += b;
    const [, s, l] = rgbToHsl(r, g, b);
    const weight = s ** 1.5 * Math.max(0.1, 1 - Math.abs(l - 0.5) * 1.8);
    const key = ((r >> 5) << 6) | ((g >> 5) << 3) | (b >> 5);
    const bucket = buckets.get(key) ?? { score: 0, r: 0, g: 0, b: 0, n: 0 };
    bucket.score += weight;
    bucket.r += r; bucket.g += g; bucket.b += b; bucket.n++;
    buckets.set(key, bucket);
  }

  const best = [...buckets.values()].sort((a, b) => b.score - a.score)[0];
  const pixels = data.length / 3;
  const [r, g, b] =
    best && best.score / pixels > 0.02
      ? [best.r / best.n, best.g / best.n, best.b / best.n]
      : [sumR / pixels, sumG / pixels, sumB / pixels];

  const [h, s, l] = rgbToHsl(r, g, b);
  const vivid = s > 0.12;
  return hslToHex(h, vivid ? Math.max(s, 0.45) : s, Math.min(0.66, Math.max(0.5, l)));
}

async function lqip(file: string): Promise<string> {
  const buf = await sharp(file).rotate().resize(12).webp({ quality: 40 }).toBuffer();
  return `data:image/webp;base64,${buf.toString("base64")}`;
}

const meta: Record<string, ImageMeta> = {};
await Promise.all(
  sources.map(async ({ src, key, file }) => {
    const { width = 0, height = 0, autoOrient } = await sharp(file).metadata();
    const w = autoOrient?.width ?? width;
    const h = autoOrient?.height ?? height;
    meta[src] = { key, w, h, color: await vividColor(file), lqip: await lqip(file) };
  }),
);

const sorted = Object.fromEntries(Object.entries(meta).sort(([a], [b]) => a.localeCompare(b)));
mkdirSync(join(root, "src/generated"), { recursive: true });
writeFileSync(
  metaFile,
  `// Generated by scripts/images.ts. Do not edit.\nimport type { ImageMeta } from "../utils/imageSizes";\n\nconst imageMeta: Record<string, ImageMeta> = ${JSON.stringify(sorted, null, 2)};\n\nexport default imageMeta;\n`,
);

console.log(
  `images: ${sources.length} source(s)` +
    (downloaded ? `, downloaded ${downloaded}` : "") +
    (written ? `, wrote ${written} variant(s)` : ", variants up to date"),
);
