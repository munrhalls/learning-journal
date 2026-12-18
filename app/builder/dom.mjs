// Minimal HTML tree for the design mocks: parse, query, clone, serialise. Pure.
// The mocks are machine-written, well-formed HTML (no optional end tags), so a small tokenizer is enough.
// Text nodes are kept verbatim (entities are NOT decoded), so serialising never changes them.

const VOID = new Set(["br", "hr", "img", "input", "meta", "link", "wbr"]);
const RAW = new Set(["script", "style"]);

export function text(value) {
  return { type: "text", value };
}

export function el(tag, attrs = {}, children = []) {
  return { type: "el", tag, attrs: { ...attrs }, children };
}

// Raw, already-escaped HTML that is spliced in as is.
export function raw(html) {
  return { type: "raw", value: html };
}

export function parse(html) {
  const root = el("#root");
  const stack = [root];
  const re = /<!--[\s\S]*?-->|<!doctype[^>]*>|<\/([a-zA-Z][\w:-]*)\s*>|<([a-zA-Z][\w:-]*)((?:"[^"]*"|'[^']*'|[^'">])*?)(\/?)>|([^<]+|<)/gi;
  let m;
  while ((m = re.exec(html))) {
    const top = stack[stack.length - 1];
    if (m[1]) {
      const tag = m[1].toLowerCase();
      const at = stack.map((n) => n.tag).lastIndexOf(tag);
      if (at > 0) stack.length = at;
    } else if (m[2]) {
      const tag = m[2].toLowerCase();
      const node = el(tag, parseAttrs(m[3]));
      top.children.push(node);
      if (RAW.has(tag)) {
        const end = html.toLowerCase().indexOf(`</${tag}`, re.lastIndex);
        const stop = end < 0 ? html.length : end;
        if (stop > re.lastIndex) node.children.push(text(html.slice(re.lastIndex, stop)));
        re.lastIndex = stop;
      } else if (!m[4] && !VOID.has(tag)) {
        stack.push(node);
      }
    } else if (m[5] !== undefined) {
      top.children.push(text(m[5]));
    }
  }
  return root;
}

function parseAttrs(source) {
  const attrs = {};
  const re = /([^\s=/"'<>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
  let m;
  while ((m = re.exec(source))) attrs[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? "";
  return attrs;
}

export function serialize(node) {
  if (node.type === "text" || node.type === "raw") return node.value;
  if (node.tag === "#root") return node.children.map(serialize).join("");
  const attrs = Object.entries(node.attrs)
    .map(([k, v]) => (v === "" ? ` ${k}` : ` ${k}="${String(v).replaceAll('"', "&quot;")}"`))
    .join("");
  if (VOID.has(node.tag)) return `<${node.tag}${attrs}>`;
  return `<${node.tag}${attrs}>${node.children.map(serialize).join("")}</${node.tag}>`;
}

export function clone(node) {
  if (node.type !== "el") return { ...node };
  return { ...node, attrs: { ...node.attrs }, children: node.children.map(clone) };
}

export function classes(node) {
  return node.type === "el" ? (node.attrs.class ?? "").split(/\s+/).filter(Boolean) : [];
}

export function hasClass(node, name) {
  return classes(node).includes(name);
}

export function addClass(node, name) {
  if (!hasClass(node, name)) node.attrs.class = [...classes(node), name].join(" ");
}

export function removeClass(node, name) {
  const rest = classes(node).filter((c) => c !== name);
  if (rest.length > 0) node.attrs.class = rest.join(" ");
  else delete node.attrs.class;
}

// Simple selector: "tag", "#id", ".class", combinations like "li.on", and descendant chains "#l li".
function matchesCompound(node, compound) {
  if (node.type !== "el") return false;
  const parts = compound.match(/[#.]?[\w-]+/g) ?? [];
  return parts.every((part) => {
    if (part[0] === "#") return node.attrs.id === part.slice(1);
    if (part[0] === ".") return hasClass(node, part.slice(1));
    return node.tag === part;
  });
}

// Returns every element under root (document order) that matches the selector.
// Supports compounds ("li.on", "#l"), descendant (space) and child (">") combinators.
export function queryAll(root, selector) {
  const chain = selector.replace(/\s*>\s*/g, " > ").trim().split(/\s+/);
  const out = [];
  const walk = (node, ancestors) => {
    if (node.type !== "el") return;
    if (matchesChain(node, ancestors, chain)) out.push(node);
    const next = [...ancestors, node];
    for (const child of node.children) walk(child, next);
  };
  // The root itself counts as an ancestor, so "body > a" works on a body element.
  for (const child of root.children) walk(child, [root]);
  return out;
}

function matchesChain(node, ancestors, chain) {
  if (!matchesCompound(node, chain[chain.length - 1])) return false;
  return ancestorsMatch(chain, chain.length - 2, ancestors, ancestors.length - 1);
}

function ancestorsMatch(chain, ci, ancestors, ai) {
  if (ci < 0) return true;
  if (chain[ci] === ">") {
    return ai >= 0 && matchesCompound(ancestors[ai], chain[ci - 1]) && ancestorsMatch(chain, ci - 2, ancestors, ai - 1);
  }
  for (let at = ai; at >= 0; at--) {
    if (matchesCompound(ancestors[at], chain[ci]) && ancestorsMatch(chain, ci - 1, ancestors, at - 1)) return true;
  }
  return false;
}

export function query(root, selector) {
  return queryAll(root, selector)[0] ?? null;
}

// All text nodes with non-blank content, in document order, skipping svg internals.
export function textNodes(node, out = []) {
  if (node.type === "text") {
    if (node.value.trim() !== "") out.push(node);
  } else if (node.type === "el" && node.tag !== "svg" && node.tag !== "script" && node.tag !== "style") {
    for (const child of node.children) textNodes(child, out);
  }
  return out;
}

export function parentOf(root, target) {
  let found = null;
  const walk = (node) => {
    if (node.type !== "el" || found) return;
    if (node.children.includes(target)) found = node;
    else node.children.forEach(walk);
  };
  walk(root);
  return found;
}

export function textContent(node) {
  if (node.type === "text") return node.value;
  if (node.type === "el" && node.tag !== "svg") return node.children.map(textContent).join("");
  return "";
}
