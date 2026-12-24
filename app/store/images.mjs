import { randomBytes } from "node:crypto";
import sharp from "sharp";
import { MEDIA_ORIGIN, MAX_WIDTH, imageKey, widths } from "./media.mjs";
import { ValidationError } from "./store.mjs";

const MAX_PIXELS = 50_000_000;
const MAX_HEIGHT = 16383; // WebP limit

// A diagram (SVG) is rasterized at 2x its own size, at most MAX_WIDTH wide and MAX_HEIGHT tall,
// then follows the raster pipeline. The SVG itself is never stored.
function openSvg(source, meta) {
  const scale = Math.max(1, Math.min(2, MAX_WIDTH / meta.width, MAX_HEIGHT / meta.height));
  const density = Math.min(100000, Math.max(1, 72 * scale));
  return sharp(source, { limitInputPixels: MAX_PIXELS, density });
}

// Raster photos and SVG diagrams. Decode, rotate and encode entirely in memory.
// Finish conversion before the first write. The original and EXIF are never uploaded.
export async function prepareImage(source) {
  const id = randomBytes(16).toString("hex");
  try {
    let input = sharp(source, { limitInputPixels: MAX_PIXELS });
    let meta = await input.metadata();
    if (!["png", "jpeg", "webp", "svg"].includes(meta.format) || meta.pages > 1) {
      throw new ValidationError("Choose a still PNG, JPEG, WebP or SVG image.");
    }
    if (meta.format === "svg") {
      input = openSvg(source, meta);
      meta = await input.metadata();
    }
    const width = Math.min((meta.autoOrient ?? meta).width, MAX_WIDTH);
    const variants = [];
    // Encode the largest first so keys carry exact output dimensions after rounding.
    let height;
    for (const size of widths(width).reverse()) {
      const { data, info } = await input.clone().autoOrient().resize({ width: size })
        .webp({ quality: 85 }).toBuffer({ resolveWithObject: true });
      height ??= info.height;
      variants.unshift({ key: imageKey(id, width, height, size), data });
    }
    return { url: `${MEDIA_ORIGIN}/${imageKey(id, width, height)}`, variants };
  } catch (error) {
    if (error instanceof ValidationError) throw error;
    throw new ValidationError("Cannot convert this image. Use a valid PNG, JPEG, WebP or SVG up to 50 megapixels.");
  }
}

export function createImageUploader(put) {
  return async function uploadImage(source) {
    const { url, variants } = await prepareImage(source);
    for (const { key, data } of variants) await put(key, data);
    return { url };
  };
}
