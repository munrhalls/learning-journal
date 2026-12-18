export const MEDIA_ORIGIN = "https://journal-media.munrhalls.com";
export const MAX_WIDTH = 1600;

// Phone, high-density phone/tablet, desktop. Never upscale the source.
export function widths(width) {
  return [480, 960].filter(w => w < width).concat(width);
}

// The largest image URL in Markdown carries the dimensions, so publishing needs no R2 reads.
export function imageKey(id, width, height, variant = width) {
  return `${id}/${width}x${height}/${variant}.webp`;
}

export function parseImage(src) {
  if (!src.startsWith(MEDIA_ORIGIN + "/")) return null;
  const key = src.slice(MEDIA_ORIGIN.length + 1);
  const match = /^([a-f0-9]{32})\/([1-9]\d{0,3})x([1-9]\d{0,4})\/\2\.webp$/.exec(key);
  if (!match) return null;
  const [, id, w, h] = match;
  const width = Number(w);
  const height = Number(h);
  if (width > MAX_WIDTH || height > 16383) return null;
  const srcset = widths(width).map(variant =>
    `${MEDIA_ORIGIN}/${imageKey(id, width, height, variant)} ${variant}w`,
  ).join(", ");
  return { width, height, srcset };
}
