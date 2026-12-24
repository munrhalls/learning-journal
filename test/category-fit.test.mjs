import { test } from "node:test";
import assert from "node:assert/strict";
import { SIZES } from "../app/templates/sizes.mjs";
import { renderLandingArt, categoryNameLimit, categoryNameProblem, textWidth } from "../app/templates/landing-art.mjs";

const DESIGNED = ["Learning to learn", "Returns on time investment", "Systems & Processes", "AI"];

test("the limit is read from every size's mock and is the narrowest slot", () => {
  const limit = categoryNameLimit();
  assert.equal(limit.sizes.length, SIZES.length);
  for (const s of limit.sizes) assert.ok(limit.em <= s.room / s.fontSize + 1e-9, s.id);
  assert.ok(limit.sizes.some((s) => s.room / s.fontSize === limit.em));
  assert.ok(limit.chars > 10 && limit.chars < 40);
});

test("a too-long name overflows its slot at some size and is refused", () => {
  const name = "W".repeat(40);
  const limit = categoryNameLimit();
  assert.ok(limit.sizes.some((s) => textWidth(name, s.fontSize) > s.room), "overflows somewhere");
  const problem = categoryNameProblem(name);
  assert.match(problem, /too long for the landing/);
  assert.match(problem, new RegExp(`${limit.chars} characters`));
});

test("every designed category name fits at every size", () => {
  for (const name of DESIGNED) assert.equal(categoryNameProblem(name), null, name);
  for (const { fontSize, room } of categoryNameLimit().sizes) {
    for (const name of DESIGNED) assert.ok(textWidth(name, fontSize) <= room, name);
  }
});

test("the boundary is the measured text width, not the character count", () => {
  const { em } = categoryNameLimit();
  let name = "";
  while (textWidth(name + "i", 1) <= em) name += "i";
  assert.equal(categoryNameProblem(name), null);
  assert.notEqual(categoryNameProblem(name + "WW"), null);
});

test("moving a long name down keeps the full label inside the mobile curve", () => {
  const name = "Returns on time investment";
  const categories = ["One", name, "Three", name].map((name, i) => ({ name, href: "/c/" + i }));
  const { svg } = renderLandingArt(SIZES[0], { categories, journal: [] });
  assert.match(svg, /y="76">Returns on time investment<\/text>/);
  const lower = /x="36" y="120" textLength="([\d.]+)" lengthAdjust="spacingAndGlyphs">Returns on time investment<\/text>/.exec(svg);
  assert.ok(lower);
  assert.ok(Number(lower[1]) > 120 && 36 + Number(lower[1]) < 175);
});
