/**
 * Build the social preview for the default year's list.
 *
 *   bun run og        (runs as part of `bun run build`, after `bun run images`)
 *
 * Output (both gitignored):
 *  - public/images/generated/og.jpg: a 1200×630 card with the list's art
 *    blurred into a color field, the top three covers fanned out, and the
 *    title set in Space Grotesk (converted to outlines, so no system font is
 *    needed)
 *  - src/generated/siteMeta.json: title, description and image URL, which
 *    the site-meta plugin in vite.config.ts writes into index.html as Open
 *    Graph / Twitter tags (crawlers don't run the app's JS)
 *
 * The image URL is absolute when public/CNAME names a domain.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import opentype from "opentype.js";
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
const { meta, content, branding, theme } = config;
const accent = theme.accentColor;

const title = fillTemplate(meta.title, meta);
const subtitle = meta.subtitle ? fillTemplate(meta.subtitle, meta) : "";
const pageTitle = meta.pageTitle ? fillTemplate(meta.pageTitle, meta) : title;
const intro = content.introText?.trim();
const description =
  intro && intro.length > 0
    ? intro.length > 200
      ? `${intro.slice(0, 197).replace(/\s+\S*$/, "")}…`
      : intro
    : [subtitle, `${title}, ranked, with notes on each.`].filter(Boolean).join(". ");

const variantFile = (src: string, size: "sm" | "md") => {
  const m = imageMetaBySrc[src];
  return m ? join(root, "public/images/generated", size, `${m.key}.webp`) : null;
};

// --- Fonts (outlines via opentype.js) -----------------------------------

const fontFile = (weight: number) =>
  join(root, `node_modules/@fontsource/space-grotesk/files/space-grotesk-latin-${weight}-normal.woff`);
const toArrayBuffer = (buf: Buffer) => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer;
const bold = opentype.parse(toArrayBuffer(readFileSync(fontFile(700))));
const medium = opentype.parse(toArrayBuffer(readFileSync(fontFile(500))));

function text(font: opentype.Font, str: string, x: number, y: number, size: number, fill: string, letterSpacing = 0) {
  const d = font.getPath(str, x, y, size, { kerning: true, letterSpacing }).toPathData(2);
  return `<path d="${d}" fill="${fill}"/>`;
}
const measure = (font: opentype.Font, str: string, size: number, letterSpacing = 0) =>
  font.getAdvanceWidth(str, size, { kerning: true, letterSpacing });

/** Break the title into lines that fit, at the largest size that keeps it to 3 lines */
function layoutTitle(maxWidth: number): { size: number; lines: string[] } {
  const words = title.split(/\s+/);
  for (let size = 104; size >= 48; size -= 4) {
    const lines: string[] = [];
    let line = "";
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (line && measure(bold, next, size, -0.03) > maxWidth) {
        lines.push(line);
        line = word;
      } else {
        line = next;
      }
    }
    if (line) lines.push(line);
    if (lines.length <= 3 && lines.every((l) => measure(bold, l, size, -0.03) <= maxWidth)) return { size, lines };
  }
  return { size: 48, lines: [title] };
}

// --- Background: the art as a blurred color field -------------------------

const samples = items
  .flatMap((item) => item.sample_images)
  .map((src) => variantFile(src, "md"))
  .filter((f): f is string => !!f && existsSync(f))
  .slice(0, 5);

const tileW = Math.ceil(W / Math.max(1, samples.length));
const strip = await sharp({ create: { width: W, height: H, channels: 3, background: "#18181b" } })
  .composite(
    await Promise.all(
      samples.map(async (file, i) => ({
        input: await sharp(file).resize(tileW, H, { fit: "cover" }).toBuffer(),
        left: i * tileW,
        top: 0,
      })),
    ),
  )
  .png()
  .toBuffer();
const background = await sharp(strip).blur(40).modulate({ brightness: 0.55, saturation: 1.5 }).png().toBuffer();

// --- Covers: the top three, fanned ----------------------------------------

const top3 = [...items].sort((a, b) => a.rank - b.rank).slice(0, 3);
const COVER_W = 250;
const COVER_H = 375;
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
  { item: top3[2], angle: -11, cx: 795, cy: 330 },
  { item: top3[1], angle: 9, cx: 1045, cy: 330 },
  { item: top3[0], angle: -1, cx: 920, cy: 312 },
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

// --- Text and decoration ------------------------------------------------

const TEXT_X = 96;
const TEXT_MAX = 560;
const { size: titleSize, lines } = layoutTitle(TEXT_MAX);
const lineHeight = titleSize * 0.98;
const eyebrowSize = 22;
const subtitleSize = 30;
const blockHeight = eyebrowSize + 28 + lines.length * lineHeight + (subtitle ? 24 + subtitleSize : 0);
let y = Math.round((H - blockHeight) / 2) + eyebrowSize;

const svgParts: string[] = [];
svgParts.push(text(bold, branding.authorName.toUpperCase(), TEXT_X, y, eyebrowSize, accent, 0.3));
y += 28;
const listSize = String(meta.listSize);
for (const line of lines) {
  y += lineHeight * 0.82;
  // The list size in the accent, the rest in white, as on the site
  let x = TEXT_X;
  for (const [i, word] of line.split(" ").entries()) {
    const piece = i === 0 ? word : ` ${word}`;
    svgParts.push(text(bold, piece, x, y, titleSize, word === listSize ? accent : "#f4f4f5", -0.03));
    x += measure(bold, piece, titleSize, -0.03);
  }
  y += lineHeight * 0.18;
}
if (subtitle) {
  y += 24 + subtitleSize * 0.8;
  svgParts.push(text(medium, subtitle, TEXT_X, y, subtitleSize, "#a1a1aa"));
}
const barTop = Math.round((H - blockHeight) / 2) - 6;

const overlay = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <linearGradient id="shade" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stop-color="#0c0c0e" stop-opacity="0.92"/>
      <stop offset="0.55" stop-color="#0c0c0e" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#0c0c0e" stop-opacity="0.2"/>
    </linearGradient>
    <radialGradient id="glow" cx="0" cy="0" r="0.9">
      <stop offset="0" stop-color="${accent}" stop-opacity="0.35"/>
      <stop offset="1" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#shade)"/>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  <rect x="${TEXT_X - 36}" y="${barTop}" width="10" height="${Math.round(blockHeight + 12)}" fill="${accent}"/>
  <g transform="translate(${TEXT_X + 6} ${H - 56})">
    <rect x="-5" y="-5" width="10" height="10" transform="rotate(45)" fill="${accent}" fill-opacity="0.4"/>
    <rect x="-7" y="-7" width="14" height="14" transform="translate(22 0) rotate(45)" fill="${accent}" fill-opacity="0.7"/>
    <rect x="-9" y="-9" width="18" height="18" transform="translate(48 0) rotate(45)" fill="${accent}"/>
  </g>
  <rect x="0" y="${H - 6}" width="${W}" height="6" fill="${accent}"/>
</svg>`);
const textLayer = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${svgParts.join("")}</svg>`);

// --- Compose --------------------------------------------------------------

const outDir = join(root, "public/images/generated");
mkdirSync(outDir, { recursive: true });
await sharp(background)
  .composite([{ input: overlay }, ...coverLayers, { input: textLayer }])
  .jpeg({ quality: 86, mozjpeg: true })
  .toFile(join(outDir, "og.jpg"));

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
      description,
      siteName: `${branding.authorName} ${fillTemplate("Top {n} {subject}", meta)}`,
      url: siteUrl,
      image: `${siteUrl || "/"}images/generated/og.jpg`,
      imageAlt: `${title}: ${subtitle}`,
      themeColor: accent,
    },
    null,
    2,
  ),
);

console.log(`og: wrote og.jpg and siteMeta.json for ${defaultYear}`);
