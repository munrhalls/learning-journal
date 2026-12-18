import { test, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { publishSite } from "../app/publisher/publish.mjs";

// Test dirs live only in /dev/shm (RAM); every one is removed in the after hook.
const made = [];

async function freshDir() {
  const dir = await fs.mkdtemp("/dev/shm/lj-test-");
  made.push(dir);
  return dir;
}

async function exists(p) {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

function fakeStore() {
  const state = { calls: 0 };
  state.store = {
    snapshot: async () => {
      state.calls++;
      return { sections: [], posts: [] };
    },
  };
  return state;
}

const build = () =>
  new Map([
    ["index.html", "<p>hi</p>"],
    ["p/a.html", "A"],
  ]);

after(async () => {
  for (const dir of made) {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("success: files exist during deploy, snapshot once, deploy once, dir removed", async () => {
  const dir = await freshDir();
  const store = fakeStore();
  let deployCalls = 0;
  let seen;
  const deploy = async () => {
    deployCalls++;
    seen = {
      index: await fs.readFile(path.join(dir, "index.html"), "utf8"),
      a: await fs.readFile(path.join(dir, "p", "a.html"), "utf8"),
    };
  };

  const result = await publishSite({ store: store.store, build, templates: {}, dir, deploy });

  assert.deepEqual(seen, { index: "<p>hi</p>", a: "A" });
  assert.equal(store.calls, 1);
  assert.equal(deployCalls, 1);
  assert.equal(await exists(dir), false);
  assert.deepEqual(result, { files: 2 });
});

test("deploy rejects: same error is rethrown and dir is removed", async () => {
  const dir = await freshDir();
  const store = fakeStore();
  const boom = new Error("deploy failed");

  await assert.rejects(
    publishSite({
      store: store.store,
      build,
      templates: {},
      dir,
      deploy: async () => {
        throw boom;
      },
    }),
    (err) => err === boom,
  );
  assert.equal(await exists(dir), false);
});

test("build throws: rejects, deploy never called, dir removed", async () => {
  const dir = await freshDir();
  const store = fakeStore();
  let deployCalls = 0;

  await assert.rejects(
    publishSite({
      store: store.store,
      build: () => {
        throw new Error("build failed");
      },
      templates: {},
      dir,
      deploy: async () => {
        deployCalls++;
      },
    }),
    /build failed/,
  );
  assert.equal(deployCalls, 0);
  assert.equal(await exists(dir), false);
});

for (const key of ["../evil.html", "/abs.html"]) {
  test(`rejects unsafe output path ${JSON.stringify(key)}: no deploy, nothing outside dir, dir removed`, async () => {
    const dir = await freshDir();
    const store = fakeStore();
    const outside = path.join(path.dirname(dir), "evil.html");
    let deployCalls = 0;

    await assert.rejects(
      publishSite({
        store: store.store,
        build: () => new Map([[key, "pwned"]]),
        templates: {},
        dir,
        deploy: async () => {
          deployCalls++;
        },
      }),
      Error,
    );
    assert.equal(deployCalls, 0);
    assert.equal(await exists(outside), false);
    assert.equal(await exists(dir), false);
  });
}
