import { randomBytes } from "node:crypto";
import sharp from "sharp";
import { MEDIA_ORIGIN, MAX_WIDTH, imageKey, widths } from "./media.mjs";
import { ValidationError } from "./store.mjs";

// Only raster photos and diagrams. Decode, rotate and encode entirely in memory.
// Finish conversion before the first write. The original and EXIF are never uploaded.
export async function prepareImage(source) {
  const id = randomBytes(16).toString("hex");
  try {
    const input = sharp(source, { limitInputPixels: 50_000_000 });
    const meta = await input.metadata();
    if (!["png", "jpeg", "webp"].includes(meta.format) || meta.pages > 1) {
      throw new ValidationError("Choose a still PNG, JPEG or WebP image.");
    }
    const width = Math.min(meta.autoOrient.width, MAX_WIDTH);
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
    throw new ValidationError("Cannot convert this image. Use a valid PNG, JPEG or WebP up to 50 megapixels.");
  }
}

export function createImageUploader(put) {
  return async function uploadImage(source) {
    const { url, variants } = await prepareImage(source);
    for (const { key, data } of variants) await put(key, data);
    return { url };
  };
}
