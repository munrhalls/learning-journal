// Entry point for `npm run publish`: builds the live site from D1 and the current design files in public/,
// then deploys it, the same as the admin's Publish button. For design agents after an approved round.
// Wiring only. The modules it connects are tested on their own.

import { createStore } from "../store/store.mjs";
import { createD1Runner } from "../store/d1.mjs";
import { build } from "../builder/build.mjs";
import { templates } from "../templates/templates.mjs";
import { publishSite, SITE_DIR } from "./publish.mjs";
import { createDeployer } from "./deploy.mjs";

const store = createStore(createD1Runner(), async () => {
  throw new Error("publish: uploads go through the admin");
});
const { files } = await publishSite({ store, build, templates, dir: SITE_DIR, deploy: createDeployer() });
console.log(`Published ${files} files to https://journal.munrhalls.com`);
