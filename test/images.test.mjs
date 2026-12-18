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

test("non-images, SVG and truncated uploads fail before storage", async () => {
  const png = await sample(30, 30).png().toBuffer();
  for (const data of [Buffer.from("bad"), Buffer.from('<svg width="20" height="10"></svg>'), png.subarray(0, 40)]) {
    await assert.rejects(prepareImage(data), ValidationError);
  }
});
