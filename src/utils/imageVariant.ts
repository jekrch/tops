import imageMetaBySrc from "../generated/imageMeta";
import { IMAGE_SIZES, type ImageMeta, type ImageSize } from "./imageSizes";

export { IMAGE_SIZES, type ImageMeta, type ImageSize };

/** Metadata recorded by scripts/images.ts for a list image, if it was processed. */
export function imageMeta(src: string): ImageMeta | undefined {
  return imageMetaBySrc[src];
}

/**
 * The resized WebP variant of a list image (local or remote), or the original
 * src if the image wasn't processed (e.g. a remote image that failed to
 * download at build time). Full-size originals are still used for lightbox zoom.
 */
export function imageVariant(src: string, size: ImageSize): string {
  const meta = imageMetaBySrc[src];
  return meta ? `/images/generated/${size}/${meta.key}.webp` : src;
}

/**
 * `srcset` candidates for a list image: the generated variants up to the
 * original's width, then the original itself.
 */
export function imageSrcSet(src: string): string | undefined {
  const meta = imageMetaBySrc[src];
  if (!meta) return undefined;
  const candidates = (Object.keys(IMAGE_SIZES) as ImageSize[])
    .filter((size) => IMAGE_SIZES[size] < meta.w)
    .map((size) => `${imageVariant(src, size)} ${IMAGE_SIZES[size]}w`);
  candidates.push(`${src} ${meta.w}w`);
  return candidates.join(", ");
}

/** The vivid color picked from an image, if known. */
export function imageColor(src: string): string | undefined {
  return imageMetaBySrc[src]?.color;
}
