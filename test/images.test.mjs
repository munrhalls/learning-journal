import { test } from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { prepareImage } from "../app/store/images.mjs";
import { parseImage, MEDIA_ORIGIN } from "../app/store/media.mjs";
import { ValidationError } from "../app/store/store.mjs";

function sample(width, height) {
  return sharp({ create: { width, height, channels: 4, background: "#ffaa00cc" } });
}

test("actual WebP outputs are capped, proportional and match the public srcset", async () => {
  for (const [width, expected] of [[120, [120]], [480, [480]], [800, [480, 800]],
    [960, [480, 960]], [2000, [480, 960, 1600]]]) {
    const source = await sample(width, width / 2).png().toBuffer();
    const { url, variants } = await prepareImage(source);
    const parsed = parseImage(url);
    assert.equal(parsed.width, expected.at(-1));
    assert.equal(parsed.height, parsed.width / 2);
    assert.equal(url, MEDIA_ORIGIN + "/" + variants.at(-1).key);
    assert.equal(variants.length, expected.length);
    for (const [i, { key, data }] of variants.entries()) {
      const info = await sharp(data).metadata();
      assert.equal(info.format, "webp");
      assert.equal(info.hasAlpha, true);
      assert.equal(info.width, expected[i]);
      assert.equal(info.height, expected[i] / 2);
      assert.equal(parsed.srcset.split(", ")[i], MEDIA_ORIGIN + "/" + key + " " + info.width + "w");
    }
  }
});

test("respects camera orientation, strips metadata and never reuses a key", async () => {
  const source = await sample(100, 200).withMetadata({ orientation: 6 }).jpeg().toBuffer();
  const first = await prepareImage(source);
  const second = await prepareImage(source);
  assert.notEqual(first.url, second.url);
  const { width, height, exif } = await sharp(first.variants[0].data).metadata();
  assert.deepEqual([width, height], [200, 100]);
  assert.equal(exif, undefined);
  assert.equal(parseImage(first.url).width, width);
});

test("non-images, broken SVG and truncated uploads fail before storage", async () => {
  const png = await sample(30, 30).png().toBuffer();
  for (const data of [Buffer.from("bad"), Buffer.from("<svg width="), png.subarray(0, 40)]) {
    await assert.rejects(prepareImage(data), ValidationError);
  }
});

const svg = (w, h, inner = '<rect width="100%" height="100%" fill="#fff"/><circle cx="50" cy="25" r="20" fill="red"/>') =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${inner}</svg>`);

test("an SVG is rasterized to WebP variants with exact key dimensions", async () => {
  for (const [w, h, width] of [[300, 150, 600], [100, 50, 200], [1000, 500, 1600], [2400, 1200, 1600]]) {
    const { url, variants } = await prepareImage(svg(w, h));
    const parsed = parseImage(url);
    assert.equal(parsed.width, width);
    assert.equal(parsed.height, width / 2);
    assert.equal(url, MEDIA_ORIGIN + "/" + variants.at(-1).key);
    for (const { key, data } of variants) {
      const info = await sharp(data).metadata();
      assert.equal(info.format, "webp");
      assert.ok(key.endsWith(`/${width}x${width / 2}/${info.width}.webp`), key);
      assert.equal(info.height, info.width / 2);
    }
  }
});

test("a transparent SVG keeps its alpha", async () => {
  const { variants } = await prepareImage(svg(200, 100, '<circle cx="100" cy="50" r="20"/>'));
  const { data, info } = await sharp(variants.at(-1).data).raw().toBuffer({ resolveWithObject: true });
  assert.equal(info.channels, 4);
  assert.equal(data[3], 0);
});

test("an SVG that references a local file still converts, without reading it", async () => {
  const inner = '<image href="file:///etc/hostname" width="100" height="50"/><rect width="10" height="10" fill="blue"/>';
  const { variants } = await prepareImage(svg(200, 100, inner));
  assert.ok(variants.length > 0);
  assert.equal((await sharp(variants[0].data).metadata()).format, "webp");
});
