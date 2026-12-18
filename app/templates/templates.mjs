import { renderPost } from "./post.mjs";
import { renderIndex } from "./index.mjs";
import { renderList } from "./list.mjs";
import { renderConsolidations } from "./consolidations.mjs";

export const templates = {
  post: renderPost,
  index: renderIndex,
  list: renderList,
  consolidations: renderConsolidations,
};
