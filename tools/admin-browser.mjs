// Optional smoke test. Run with Playwright and its Chromium installed:
// TMPDIR=/dev/shm node tools/admin-browser.mjs
// No D1, R2 or deployment credentials needed.
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import { randomBytes } from "node:crypto";
import sharp from "sharp";
import { createAdminServer } from "../app/admin/server.mjs";
import { createStore } from "../app/store/store.mjs";
import { createMemoryRunner } from "../app/store/memory-run.mjs";
import { createImageUploader } from "../app/store/images.mjs";
import { build } from "../app/builder/build.mjs";
import { templates } from "../app/templates/templates.mjs";

const { chromium } = createRequire(import.meta.url)("playwright");
const secret = randomBytes(24).toString("hex");
let files,
  media = new Map(),
  errors = [],
  fail = false;
const store = createStore(
  await createMemoryRunner(),
  createImageUploader((k, v) => media.set(k, v)),
);
const server = createAdminServer({
  store,
  secret,
  pageHtml: fs.readFileSync("app/admin/page.html", "utf8"),
  publish: async () => {
    if (fail) throw Error("offline");
    files = build(await store.snapshot(), templates);
    return { files: files.size };
  },
});
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const p = await browser.newPage(),
    l = (s) => p.locator(s),
    click = (s) => l(s).click(),
    fill = (s, v) => l(s).fill(v),
    wait = () => p.waitForSelector("#save:enabled"),
    act = async (s) => {
      await click(s);
      await wait();
    };
  p.setDefaultTimeout(4000);
  p.on("pageerror", (e) => errors.push(e.message));
  let accept = true,
    dialogs = [];
  p.on("dialog", (d) => {
    dialogs.push(d.message());
    return accept ? d.accept() : d.dismiss();
  });
  await p.route(/^https:/, (r) => {
    const b = media.get(new URL(r.request().url()).pathname.slice(1));
    return b ? r.fulfill({ body: b, contentType: "image/webp" }) : r.abort();
  });
  await p.goto("http://127.0.0.1:" + server.address().port + "/?k=" + secret);
  await p.waitForSelector("#section option", { state: "attached" });
  // Verify failed uploads leave the editor intact.
  await l("#image-file").setInputFiles({
    name: "invalid.png",
    mimeType: "image/png",
    buffer: Buffer.from("invalid"),
  });
  await wait();
  assert.match(await l("#status-line").innerText(), /Error/);
  assert.equal(media.size, 0);
  await fill("#title", "Scout");
  await fill("#body", "**check**");
  await l("#status").selectOption("live");
  await act("#save");
  await act("#publish");
  assert.match(files.get("p/scout.html"), /<strong>check/);
  assert.equal(errors.length, 0);
  const issues = [],
    check = (v, msg) => {
      if (!v) {
        issues.push(msg);
        console.log("FAIL", msg);
      }
    };
  const add = async (name) => {
    await fill("#cat-name", name);
    await act("#cat-add");
  };
  await add("W".repeat(40));
  assert.equal(await l(".cat-row").count(), 0);
  for (const n of ["One", "Two", "Three", "Four", "Five"]) await add(n);
  await fill(".cat-row:first-child input", "Changed");
  await act(".cat-row:first-child button:nth-child(4)");
  assert.equal(await l(".cat-row:nth-child(2) input").inputValue(), "Changed");
  await act(".cat-row:nth-child(2) button:nth-child(3)");
  await act(".cat-row:first-child button:nth-child(2)");
  await click("#new");
  await fill("#title", "Mixed");
  await fill("#date", "2025-11-21");
  await l("#section").selectOption({ label: "Changed" });
  // Mix Markdown, video, picker, clipboard and drag/drop in one post.
  await fill(
    "#body",
    "## Hello\n\n**bold** and [link](https://example.org)\n\n- list\n\nBefore\nhttps://youtu.be/abcdefghijk\nAfter\n\n",
  );
  const src = sharp({ create: { width: 1100, height: 240, channels: 3, background: "orange" } });
  for (const [type, how] of [
    ["png", "picker"],
    ["jpeg", "paste"],
    ["webp", "drop"],
    ["svg+xml", "drop"],
  ]) {
    const b =
      type === "svg+xml"
        ? Buffer.from(
            '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="150"><circle cx="60" cy="50" r="30"/></svg>',
          )
        : await src.clone().toFormat(type).toBuffer();
    if (how === "picker") {
      const fc = p.waitForEvent("filechooser");
      await click("#add-image");
      await (await fc).setFiles({ name: "image.png", mimeType: "image/png", buffer: b });
    } else
      await l("#body").evaluate(
        (el, [how, type, b]) => {
          let dt = new DataTransfer();
          dt.items.add(
            new File([Uint8Array.from(atob(b), (x) => x.charCodeAt(0))], "image", { type: "image/" + type }),
          );
          el.dispatchEvent(
            how === "drop"
              ? new DragEvent(how, { dataTransfer: dt })
              : new ClipboardEvent(how, { clipboardData: dt }),
          );
        },
        [how, type, b.toString("base64")],
      );
    await wait();
    await p.keyboard.insertText(type);
    await p.keyboard.press("Control+End");
    await p.keyboard.insertText("\n\n");
  }
  await p.waitForSelector('#preview img[alt="svg+xml"]');
  assert.equal(media.size, 11);
  assert.equal(await l('#preview img[alt]:not([alt=""])').count(), 4);
  check((await l("#preview .video").count()) === 1, "own-line video");
  for (const img of await l('#preview img[alt]:not([alt=""])').all()) {
    await img.scrollIntoViewIfNeeded();
    await p.waitForFunction((el) => el.complete, await img.elementHandle());
    await img.evaluate((el) => el.decode());
  }
  await click("#preview .video");
  await p.waitForSelector("#preview iframe");
  assert.match(await l("#preview iframe").getAttribute("src"), /youtube-nocookie\.com\/embed\/abcdefghijk/);
  const mixed = await l("#body").inputValue();
  accept = false;
  await click("#new");
  await click("#list button");
  await click("#publish");
  assert.equal(await l("#body").inputValue(), mixed);
  accept = true;
  await p.keyboard.press("Control+s");
  await wait();
  assert.match(await l("#status-line").innerText(), /Saved.*draft/);
  await act("#publish");
  assert(!files.has("p/mixed.html"));
  await l("#status").selectOption("live");
  await act("#save");
  await act("#publish");
  assert(files.get("p/mixed.html").includes("data-youtube"));
  assert.equal((files.get("p/mixed.html").match(/srcset=/g) || []).length >= 4, true);
  await fill("#filter-title", "MiX");
  assert.equal(await l("#list button").count(), 1);
  await l("#filter-section").selectOption({ label: "Decisions" });
  assert(await l("#list-empty").isVisible());
  await l("#filter-section").selectOption("all");
  await click("#new");
  await click("#list button");
  assert.equal(await l("#body").inputValue(), mixed);
  // Deleting a category hides its live post. Recover it and move it through every destination.
  await act(".cat-row:first-child button:last-child");
  assert.match(dialogs.at(-1), /1 post/);
  await act("#publish");
  assert(!files.has("p/mixed.html"));
  await l("#filter-section").selectOption("orphans");
  await click("#orphans button");
  for (const opt of await l("#section optgroup option").allTextContents()) {
    await l("#section").selectOption({ label: opt });
    await act("#save");
    assert.match(await l("#status-line").innerText(), /Saved/);
    assert.equal(await l("#section option:checked").innerText(), opt);
    assert.equal(await l("#orphans button").count(), 0);
  }
  await act("#publish");
  assert(files.has("p/mixed.html"));
  await fill("#title", "x".repeat(190));
  await act("#save");
  await l("#filter-section").selectOption("all");
  await fill("#filter-title", "");
  await p.setViewportSize({ width: 360, height: 800 });
  check(await p.evaluate(() => document.documentElement.scrollWidth <= 360), "phone overflow");
  // Hold a save open to test the editor lock.
  await p.route("**/api/posts", async (r) => {
    if (r.request().method() === "POST") await new Promise((resolve) => setTimeout(resolve, 500));
    await r.continue();
  });
  await fill("#title", "Slow");
  await click("#save");
  for (const field of ["title", "date", "body", "section", "status"])
    check(!(await l("#" + field).isEditable()), "unlocked " + field);

  await wait();
  await p.reload();
  await p.waitForSelector(".cat-row");
  check(await l("#unpublished").isVisible(), "reload lost unpublished");
  await act("#publish");
  await fill(".cat-row:first-child input", "Pending");
  const count = dialogs.length;
  accept = false;
  await act("#publish");
  check(dialogs.length > count, "unsaved category publish");
  accept = true;
  await act(".cat-row:first-child button:nth-child(2)");
  fail = true;
  await act("#publish");
  assert(await l("#unpublished").isVisible());
  fail = false;
  await act("#publish");
  for (let i = 0; i < 2; i++) {
    await click("#list li:first-child button");
    await act("#delete-post");
  }
  await act("#publish");
  assert(![...files.keys()].some((k) => k.startsWith("p/")));
  console.log("issues", issues, "errors", errors);
  assert.deepEqual([...issues, ...errors], []);
} finally {
  await browser.close();
  server.close();
}
