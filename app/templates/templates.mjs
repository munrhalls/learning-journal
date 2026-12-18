import { renderPost } from "./post.mjs";
import { renderIndex } from "./index.mjs";
import { renderList } from "./list.mjs";
import { renderConsolidations } from "./consolidations.mjs";
import { renderLanding } from "./landing.mjs";

export const templates = {
  post: renderPost,
  index: renderIndex,
  list: renderList,
  consolidations: renderConsolidations,
  // The landing page: returns a Map of files (index.html plus the art under /l/). Replaces `index` when present.
  landing: renderLanding,
};
