/**
 * Build the social preview for the default year's list.
 *
 *   bun run og        (runs as part of `bun run build`, after `bun run images`)
 *
 * Output (both gitignored):
 *  - public/images/generated/og.jpg: a 1200×630 card with the top three covers
 *    fanned out on a plain dark background, no text
 *  - src/generated/siteMeta.json: titles and image URL, which the site-meta
 *    plugin in vite.config.ts writes into index.html as Open Graph / Twitter
 *    tags (crawlers don't run the app's JS)
 *
 * The image URL is absolute when public/CNAME names a domain.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import sharp from "sharp";
import { fillTemplate } from "../src/types/ListConfig";
import type { YearList } from "../src/types/YearList";
import imageMetaBySrc from "../src/generated/imageMeta";

const root = resolve(import.meta.dirname, "..");
const W = 1200;
const H = 630;

// --- The list -----------------------------------------------------------

const registry = readFileSync(join(root, "src/data/lists.ts"), "utf8");
const defaultYear = /DEFAULT_YEAR = "(\d{4})"/.exec(registry)?.[1];
const listFile = join(root, `src/data/lists/${defaultYear}.ts`);
if (!defaultYear || !existsSync(listFile)) {
  console.warn("og: no list file for the default year; skipping");
  process.exit(0);
}
const { config, items }: YearList = (await import(listFile)).default;
const { meta, theme } = config;

const title = fillTemplate(meta.title, meta);
const pageTitle = meta.pageTitle ? fillTemplate(meta.pageTitle, meta) : title;
const shareTitle = meta.shareTitle ? fillTemplate(meta.shareTitle, meta) : pageTitle;

const variantFile = (src: string, size: "sm" | "md") => {
  const m = imageMetaBySrc[src];
  return m ? join(root, "public/images/generated", size, `${m.key}.webp`) : null;
};

// --- Covers: the top three, fanned ----------------------------------------

const top3 = [...items].sort((a, b) => a.rank - b.rank).slice(0, 3);
const COVER_W = 300;
const COVER_H = 450;
const PAD = 40;

async function coverTile(src: string, angle: number) {
  const file = variantFile(src, "md");
  if (!file || !existsSync(file)) return null;
  const cover = await sharp(file).resize(COVER_W, COVER_H, { fit: "cover" }).toBuffer();
  const shadow = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${COVER_W + PAD * 2}" height="${COVER_H + PAD * 2}"><rect x="${PAD}" y="${PAD + 14}" width="${COVER_W}" height="${COVER_H}" fill="black" fill-opacity="0.65"/></svg>`,
  );
  const tile = await sharp(await sharp(shadow).blur(16).png().toBuffer())
    .composite([{ input: cover, left: PAD, top: PAD }])
    .png()
    .toBuffer();
  return sharp(tile).rotate(angle, { background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer({ resolveWithObject: true });
}

// Back to front: #3, #2, then #1 on top
const fan = [
  { item: top3[2], angle: -9, cx: 435, cy: 327 },
  { item: top3[1], angle: 9, cx: 765, cy: 327 },
  { item: top3[0], angle: 0, cx: 600, cy: 312 },
].filter((f) => f.item);

const coverLayers = (
  await Promise.all(
    fan.map(async ({ item, angle, cx, cy }) => {
      const tile = await coverTile(item.cover_image, angle);
      if (!tile) return null;
      const { width = 0, height = 0 } = tile.info;
      return { input: tile.data, left: Math.round(cx - width / 2), top: Math.round(cy - height / 2) };
    }),
  )
).filter((l): l is NonNullable<typeof l> => l !== null);

// --- Compose --------------------------------------------------------------

const outDir = join(root, "public/images/generated");
mkdirSync(outDir, { recursive: true });
const card = await sharp({ create: { width: W, height: H, channels: 3, background: "#18181b" } })
  .composite(coverLayers)
  .jpeg({ quality: 86, mozjpeg: true })
  .toBuffer();
writeFileSync(join(outDir, "og.jpg"), card);
// Link previews are cached by image URL, so it changes whenever the card does
const version = createHash("sha256").update(card).digest("hex").slice(0, 8);

const cname = existsSync(join(root, "public/CNAME"))
  ? readFileSync(join(root, "public/CNAME"), "utf8").trim()
  : "";
const siteUrl = cname ? `https://${cname}/` : "";

mkdirSync(join(root, "src/generated"), { recursive: true });
writeFileSync(
  join(root, "src/generated/siteMeta.json"),
  JSON.stringify(
    {
      title: pageTitle,
      shareTitle,
      url: siteUrl,
      image: `${siteUrl || "/"}images/generated/og.jpg?v=${version}`,
      imageAlt: shareTitle,
      themeColor: theme.accentColor,
    },
    null,
    2,
  ),
);

console.log(`og: wrote og.jpg and siteMeta.json for ${defaultYear}`);
