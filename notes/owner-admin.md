# Owner editing of one mixed post

Scope: the document models and editing rules stated by ProseMirror, Editor.js, Lexical, Ghost's editor, MDX, and the WHATWG HTML content model for video, img, figure, and figcaption. WordPress was not used as a source.

## ProseMirror

### Stored document shape

A ProseMirror document is a node, which holds a fragment containing zero or more child nodes. The content of a node is stored in a `Fragment`, a sequence of nodes. A full document is just a node. Typically it contains a series of block nodes, some of which may be textblocks that contain inline content.
https://prosemirror.net/docs/guide/ — Structure; Data structures

Inline content is a flat sequence, with markup attached as metadata, not a nested tree of wrapper elements. Adjacent text nodes with the same marks are combined, and empty text nodes are not allowed.
https://prosemirror.net/docs/guide/ — Structure

Documents have a built-in JSON form: `toJSON` produces an object that can be passed to `JSON.stringify`, and `nodeFromJSON` parses it back.
https://prosemirror.net/docs/guide/ — Serialization and Parsing

What may appear where is a schema of content expressions. `"heading paragraph+"` means first a heading, then one or more paragraphs. `"paragraph*"` means zero or more. Groups and `|` express choices.
https://prosemirror.net/docs/guide/ — Schemas; Content Expressions

### Text versus media

A typical paragraph is a textblock: a block node with inline content. A heading in the guide's schema example has `content: "text*"` and a `level` attribute. Text is a node; strong and emphasis are marks on inline content, not nested elements.
https://prosemirror.net/docs/guide/ — Structure; Content Expressions; Marks; Attributes

"Text, hard breaks, and inline images are inline leaf nodes." An image node might store its alt text and the URL of the image in attributes. In the position example, an `img` sits inside a paragraph and counts as one token.
https://prosemirror.net/docs/guide/ — Structure; Data structures; Indexing

"You can also have leaf blocks that are simply empty, for example a horizontal rule or a video element." A horizontal rule is also given as a block leaf. The guide does not define a video node spec, a file field, or a diagram node. A diagram node is not in this source.
https://prosemirror.net/docs/guide/ — Structure

### How the owner controls order

Nodes can be addressed as a tree, by child index, or as a flat token sequence where any position is an integer. "The start of the document, right before the first content, is position 0." Entering or leaving a non-leaf node counts as one token. Each text character counts as one. "Leaf nodes that do not allow content (such as images) also count as a single token."
https://prosemirror.net/docs/guide/ — Indexing

`Node.replace` replaces a range of the document with a slice of new content. To update a node shallowly, `copy` creates a similar node with new content. `Fragment.replaceChild` and `append` update a fragment.
https://prosemirror.net/docs/guide/ — Changing; Data structures

### Official UI

The core view "handles direct interaction with the editing surface, such as typing, clicking, copying, pasting, and dragging, but not much beyond that." Displaying a menu is outside the core view and is arranged through plugins. The guide points at `prosemirror-example-setup` for a menu and says that package is an example, not a production library. Slices exist for copy-paste and drag-drop. A slash menu and a card picker are not specified.
https://prosemirror.net/docs/guide/ — The view component; Commands; Slices

### Hard or out of scope

The schema, not a fixed block list, decides which nodes exist. Primitive node-creation methods do not always check that content is valid; transforms do. Browsers collapse an empty block, so the guide recommends requiring at least one child in block containers. Video file bytes, embeds, and custom diagram nodes are not in this source.
https://prosemirror.net/docs/guide/ — Content Expressions; Structure

## Editor.js

### Stored document shape

Editor.js is a block-style editor. `editor.save()` returns a Promise that resolves with data whose documented shape has `time`, `blocks`, and `version`. `blocks` is an array of objects with `id`, `type`, and `data`. "`type` field in Block data is the key of object of Editor config's `tools` property." Getting started says: "There is the only Paragraph block already included in Editor.js." Other block tools are installed and connected.
https://editorjs.io/base-concepts — What does it mean block-styled
https://editorjs.io/saving-data — Saving data; Output data format; Configure Block type
https://editorjs.io/getting-started — Tools installation

A paragraph block's data is a `text` string. A header block's data is `text` plus `level`.
https://editorjs.io/saving-data — Output data format

### Text versus media

The workspace is separate blocks: "paragraphs, headings, images, lists, quotes, etc." Each block is its own contenteditable or a more complex structure from a plugin. Text of a paragraph or header lives in `data.text`. An image is a different block, not a mark inside that text.
https://editorjs.io/base-concepts — What does it mean block-styled

Under Clean JSON Output, one sample block is `type` `"image"` with `data.file.url` `"assets/codex2x.png"`, plus `withBorder`, `withBackground`, `stretched`, and `caption`.
https://editorjs.io/ — Clean JSON Output

The block-tool tutorial builds a different image tool whose `save` returns `{ url: blockContent.value }`, and the saved block is `{ "type": "image", "data": { "url": "..." } }`. The same page says the tool is selected from the toolbox and `render` supplies the block UI.
https://editorjs.io/the-first-plugin — Render and Save; Testing the save method

Those two image `data` shapes disagree. Both are on editorjs.io. This note does not pick one.

Getting started names Image, Simple Image, Link embeds, and Embeds as tools to install. Their README files are linked on github.com/editor-js, which was not opened. No embed `data` object and no video block appear on the editorjs.io pages opened. A diagram block is not in this source.
https://editorjs.io/getting-started — Tools installation

The same homepage sample includes an `attaches` block whose `data.file` has `url`, `size`, `name`, and `extension`, plus a `title`. That is a file block, not a video block.
https://editorjs.io/ — Clean JSON Output

### How the owner controls order

Saved order is the order of the `blocks` array. The Blocks API addresses blocks by index. `insert`'s position parameter is "Position for block. By default, it will inserted after current Block." `delete` notes that "Blocks below will be shifted up." `move(toIndex, fromIndex)` moves a block. `swap` is deprecated in favor of `move`.
https://editorjs.io/saving-data — Output data format
https://editorjs.io/blocks — insert; Delete; move; Swap

### Official UI

The toolbox is a Plus button: "Press `Tab` or click on the Plus Button and our Tool will be there." A tool appears there when it defines `toolbox` with `icon` and `title`. Getting started also describes an inline toolbar. Menu Config describes items for the Block Tunes menu. A slash menu is not specified. A drag gesture is not specified; moving a block is specified as `blocks.move` by index.
https://editorjs.io/the-first-plugin — Displaying at the Toolbox
https://editorjs.io/getting-started — Tools connection
https://editorjs.io/menu-config — Menu Config
https://editorjs.io/blocks — move

### Hard or out of scope

Block behavior, including image and embed data, is defined by plugins, not by a fixed core schema. The core output is only `time`, `blocks`, and `version`, and "The values of this fields are depend on the Tools you use." Video files and a diagram block are not in the editorjs.io pages opened.
https://editorjs.io/saving-data — Output data format
https://editorjs.io/base-concepts — API pluggable?

## Lexical

### Stored document shape

An editor state is an immutable snapshot: a tree of nodes under a single `RootNode`, plus a selection. "The editor state, not the DOM, is the source of truth." `toJSON()` serializes the document tree only. Selection and runtime node keys are not included. `parseEditorState` restores JSON when the same node types are registered.
https://lexical.dev/docs/intro — Editor state
https://lexical.dev/docs/concepts/editor-state — Understanding the Editor State

"There is only ever a single `RootNode` in an `EditorState` and it is always at the top." Lexical forbids inserting text nodes directly into a `RootNode`.
https://lexical.dev/docs/concepts/nodes — `RootNode`

"Lexical's node tree is shaped like the HTML it renders." Ordinary children "form an ordered list under their parent and are read with `getChildren()`." A named slot is a separate channel, keyed by name instead of position.
https://lexical.dev/docs/concepts/document-model — A DOM-like tree

### Text versus media

Base nodes are `RootNode`, `LineBreakNode`, `ElementNode`, `TextNode`, and `DecoratorNode`. `ElementNode`, `TextNode`, and `DecoratorNode` can be extended.
https://lexical.dev/docs/concepts/nodes — Base Nodes

`ElementNode` is a parent, block-level (`ParagraphNode`, `HeadingNode`) or inline (`LinkNode`). `TextNode` is a leaf that contains text, with a `format` property (bold, italic, and others). Bold or italic is a format on a `TextNode`, not a separate element. The editor-state example shows one paragraph whose children are a flat list of text nodes.
https://lexical.dev/docs/concepts/nodes — `ElementNode`; `TextNode`
https://lexical.dev/docs/concepts/document-model — Working with the tree
https://lexical.dev/docs/concepts/editor-state — Why is it necessary?

`DecoratorNode` is a "Wrapper node to insert arbitrary view (component) inside the editor." Use one when "The content is represented by structured data rather than editable text." "A custom paragraph style is usually an `ElementNode`, while a video embed is a decorator." `DecoratorNode` is inline by default. Override `isInline()` to return `false` "for block-level content such as horizontal rules, video embeds, or cards."
https://lexical.dev/docs/concepts/nodes — `DecoratorNode`
https://lexical.dev/docs/concepts/decorators — When to use a decorator; Inline and block decorators

The document-model page illustrates "a block image, and a card" and says "a decorator such as the image could also expose an editable caption" through a named slot. The decorators page's `VideoNode` example stores a video id in node state and renders a player from that id. Those are examples of custom nodes. A diagram node is not in this source.
https://lexical.dev/docs/concepts/document-model — A DOM-like tree
https://lexical.dev/docs/concepts/decorators — State and serialization

"Store only serializable data on the node or in NodeState." Do not store React elements, DOM nodes, functions, `Map`, or `Set` in node state. "The decorated UI should be derived from that data."
https://lexical.dev/docs/concepts/decorators — State and serialization

### How the owner controls order

"A position in the document is a node plus an offset within it." Children are an ordered list. The decorators example inserts a video by dispatching a command that calls `$insertNodes([$createVideoNode(videoID)])`.
https://lexical.dev/docs/concepts/document-model — A DOM-like tree
https://lexical.dev/docs/concepts/decorators — Registering decorators

### Official UI

"Lexical supplies the editing infrastructure. Your application supplies the layout, toolbars, menus, styling, and storage." A decorator command "can then be dispatched from a toolbar, menu, or any other UI." A slash menu, a card picker, and drag are not specified.
https://lexical.dev/docs/intro — What can you build?
https://lexical.dev/docs/concepts/decorators — Registering decorators

### Hard or out of scope

The five base nodes do not include an image, video, or diagram node. A video embed is described as a decorator the application defines, and the example stores an id, not media bytes. The intro says custom nodes "define how they render." `setEditorState` "rejects an `EditorState` that satisfies `editorState.isEmpty()` — i.e. the root is the only node and there is no selection." A development build throws. Production warns with the same message and recovers by appending an empty `ParagraphNode`.
https://lexical.dev/docs/concepts/nodes — Base Nodes
https://lexical.dev/docs/concepts/decorators — When to use a decorator; State and serialization
https://lexical.dev/docs/intro
https://lexical.dev/docs/concepts/editor-state — warning on `setEditorState`

## Ghost cards

Ghost states that its editor is Lexical. The former Koenig repository README says "Ghost editor, based on the Lexical framework" and that the code now lives in `TryGhost/Ghost` at `koenig`. The Koenig directory README says `koenig-lexical` is "The Lexical-based rich text editor" and that `kg-default-nodes` is "Lexical node definitions for all of Ghost's cards" and "the single source of truth for node rendering." The Admin API says: "At the heart of every post is a Lexical field, containing a standardised JSON-based representation of your content."
https://github.com/TryGhost/Koenig/raw/refs/heads/main/README.md — Koenig
https://github.com/TryGhost/Ghost/raw/refs/heads/main/koenig/README.md — Packages
https://docs.ghost.org/admin-api/posts/overview — The post object

### Stored document shape

The post object has a `lexical` string. The documented example is a JSON object whose `root` has a `children` array. In that example the only child is `type` `"paragraph"`, and that paragraph's child is `type` `"extended-text"` with a `text` field. By default the API expects and returns Lexical only; `formats` can add HTML.
https://docs.ghost.org/admin-api/posts/overview — The post object

`ExtendedTextNode` extends Lexical `TextNode`, `getType()` returns `'extended-text'`, and `isInline()` returns true. `ExtendedHeadingNode` extends `HeadingNode`, and `getType()` returns `'extended-heading'`. `DEFAULT_NODES` is paired with "the base Lexical nodes your content needs." The paragraph HTML import returns a null conversion when the element is an empty paragraph inside a Google Docs wrapper (`[id^="docs-internal-guid-"]`). The comment says Google Docs wraps dividers in paragraphs without text content, and they are removed to avoid empty paragraphs. There is no Ghost paragraph class in the node list that was opened.
https://github.com/TryGhost/Ghost/raw/refs/heads/main/koenig/kg-default-nodes/src/nodes/ExtendedTextNode.ts — `ExtendedTextNode`
https://github.com/TryGhost/Ghost/raw/refs/heads/main/koenig/kg-default-nodes/src/nodes/ExtendedHeadingNode.ts — `ExtendedHeadingNode`
https://github.com/TryGhost/Ghost/raw/refs/heads/main/koenig/kg-default-nodes/README.md — Usage
https://github.com/TryGhost/Ghost/raw/refs/heads/main/koenig/kg-default-nodes/src/serializers/paragraph.ts

Cards are generated decorator nodes. `KoenigDecoratorNode` extends Lexical `DecoratorNode`. `generateDecoratorNode` documents `isInline()` as "All our cards are top-level blocks." `exportJSON` "Serializes a Lexical node to JSON. The JSON content is then saved to the database." Each card's JSON includes `type` and `version` plus its properties.
https://github.com/TryGhost/Ghost/raw/refs/heads/main/koenig/kg-default-nodes/src/KoenigDecoratorNode.ts — `KoenigDecoratorNode`
https://github.com/TryGhost/Ghost/raw/refs/heads/main/koenig/kg-default-nodes/src/generate-decorator-node.ts — `isInline`; `exportJSON`

`DEFAULT_NODES`, in array order, is: `ExtendedTextNode`, `extendedTextNodeReplacement`, `ExtendedHeadingNode`, `extendedHeadingNodeReplacement`, `ExtendedQuoteNode`, `extendedQuoteNodeReplacement`, `CodeBlockNode`, `ImageNode`, `MarkdownNode`, `VideoNode`, `AudioNode`, `CalloutNode`, `CallToActionNode`, `AsideNode`, `HorizontalRuleNode`, `HtmlNode`, `FileNode`, `ToggleNode`, `ButtonNode`, `HeaderNode`, `BookmarkNode`, `PaywallNode`, `ProductNode`, `EmbedNode`, `EmailNode`, `GalleryNode`, `EmailCtaNode`, `SignupNode`, `TransistorNode`, `TKNode`, `AtLinkNode`, `AtLinkSearchNode`, `ZWNJNode`.
https://github.com/TryGhost/Ghost/raw/refs/heads/main/koenig/kg-default-nodes/src/kg-default-nodes.ts — `DEFAULT_NODES`

The theme docs list a different set of card asset names: `audio`, `blockquote`, `bookmark`, `button`, `callout`, `file`, `gallery`, `header`, `nft`, `product`, `toggle`, `video`, and `signup`. They also describe image, embed, Markdown, and HTML cards outside that list. `nft` is in the theme list and is not a class in `DEFAULT_NODES`. Both lists are reported here and not merged.
https://docs.ghost.org/themes/content — Editor cards; `and`

### Text versus media

A heading and a paragraph in the Admin API example are element nodes with `extended-text` children. `ExtendedHeadingNode` is the heading replacement, not `HeaderNode`. `HeaderNode` is a separate entry in `DEFAULT_NODES`. The theme docs also have a header card. The fields of `HeaderNode` were not opened.
https://docs.ghost.org/admin-api/posts/overview — The post object
https://github.com/TryGhost/Ghost/raw/refs/heads/main/koenig/kg-default-nodes/src/kg-default-nodes.ts — `DEFAULT_NODES`

`ImageNode` is `nodeType: 'image'`. Properties: `src` (default `''`), `caption`, `title`, `alt`, `cardWidth` (default `'regular'`), `width`, `height`, `href`. `exportJSON` writes `type: 'image'`. If `src` starts with `data:`, the saved `src` is the string `'<base64String>'`, not the data URL. Caption is marked `wordCount: true`.
https://github.com/TryGhost/Ghost/raw/refs/heads/main/koenig/kg-default-nodes/src/nodes/image/ImageNode.ts — `imageProperties`; `exportJSON`

Theme HTML for that card is a `figure` with class `kg-image-card` containing an `img` with class `kg-image` and a `figcaption`. "The editor allows three size options for images: normal, wide and full width," encoded as no extra class, `kg-width-wide`, or `kg-width-full`. The node source's widths are `'regular'`, `'wide'`, and `'full'`. The words "normal" and "regular" are both in Ghost's sources and are not defined as the same value here.
https://docs.ghost.org/themes/content — `<figure>` and `<figcaption>`; Image size options
https://github.com/TryGhost/Ghost/raw/refs/heads/main/koenig/kg-default-nodes/src/utils/card-widths.ts — `CARD_WIDTHS`

`VideoNode` is `nodeType: 'video'`. Properties include `src`, `caption`, `fileName`, `mimeType`, `width`, `height`, `duration`, `thumbnailSrc`, `customThumbnailSrc`, thumbnail dimensions, `cardWidth` (default `'regular'`), and `loop`. `exportJSON` writes `type: 'video'`. A `data:` `src` is saved as the string `'<base64String>'`, same as an image. The theme docs say "Video card allows uploading custom video files" and show a `figure.kg-video-card` whose example contains a `video` element with a `src` URL.
https://github.com/TryGhost/Ghost/raw/refs/heads/main/koenig/kg-default-nodes/src/nodes/video/VideoNode.ts — `videoProperties`; `exportJSON`
https://docs.ghost.org/themes/content — Video upload card

`EmbedNode` is in `DEFAULT_NODES`. Theme HTML for an embed card is a `figure.kg-embed-card` whose content "represents card content" as an `iframe`. `GalleryNode` is a separate image card. A diagram node is not in `DEFAULT_NODES` and is not in the theme card list.
https://github.com/TryGhost/Ghost/raw/refs/heads/main/koenig/kg-default-nodes/src/kg-default-nodes.ts — `DEFAULT_NODES`
https://docs.ghost.org/themes/content — Embed card; Gallery card

URL-bearing properties are declared with `urlType` `'url'`, `'html'`, or `'markdown'`. `urlTransformMap` "Transforms URLs contained in the payload to relative paths (`__GHOST_URL__/relative/path/`), so that URLs to be changed without having to update the database."
https://github.com/TryGhost/Ghost/raw/refs/heads/main/koenig/kg-default-nodes/src/generate-decorator-node.ts — `urlTransformMap`

### How the owner controls order

The stored Lexical example is a `root.children` array. Card nodes are top-level blocks in that tree. The editor README describes drag reordering of cards: while read-only, "none can be selected, edited, inserted, deleted or dragged" and "a drag under way is abandoned." A separate `readOnly` prop "only turns off drag reordering."
https://docs.ghost.org/admin-api/posts/overview — The post object
https://github.com/TryGhost/Ghost/raw/refs/heads/main/koenig/kg-default-nodes/src/generate-decorator-node.ts — `isInline`
https://github.com/TryGhost/Ghost/raw/refs/heads/main/koenig/koenig-lexical/README.md — Read-only

### Official UI

The theme docs say authors use "a formatting toolbar" and "pull in dynamic blocks of content like photos, videos, tweets, embeds, code and markdown." Blockquote style is cycled with "the blockquote toolbar icon."
https://docs.ghost.org/themes/content — Content; Alternative blockquote style

The editor README names "the format and link toolbars, the plus and slash card menus, and the emoji, link search, Unsplash, GIF and video thumbnail pickers." Drag reordering is described in that same read-only section. The image editor "is a window of its own." `kg-unsplash-selector` is "React Unsplash image picker."
https://github.com/TryGhost/Ghost/raw/refs/heads/main/koenig/koenig-lexical/README.md — Read-only
https://github.com/TryGhost/Ghost/raw/refs/heads/main/koenig/README.md — Editor UI

### Hard or out of scope

Mobiledoc packages `kg-card-factory` and `kg-default-cards` are still used "to render posts that have never been converted from Mobiledoc." The README says "Avoid new work here."
https://github.com/TryGhost/Ghost/raw/refs/heads/main/koenig/README.md — Legacy (Mobiledoc era)

Image and video `exportJSON` replace a `data:` `src` with the string `'<base64String>'`. Bookmark and embed cards "make external web requests." The GIF card needs a Klipy API key in local demo setup. A diagram card is not in this source.
https://github.com/TryGhost/Ghost/raw/refs/heads/main/koenig/kg-default-nodes/src/nodes/image/ImageNode.ts — `exportJSON`
https://github.com/TryGhost/Ghost/raw/refs/heads/main/koenig/kg-default-nodes/src/nodes/video/VideoNode.ts — `exportJSON`
https://github.com/TryGhost/Ghost/raw/refs/heads/main/koenig/koenig-lexical/README.md — Bookmark & Embed cards; Gif card

Card-level `visibility` exists on the generated nodes when `hasVisibility` is set. Image and video set it. The Admin API says HTML and call-to-action cards support a `visibility` object, and that stripping it resets visibility. "Card-level visibility is a Lexical JSON feature."
https://github.com/TryGhost/Ghost/raw/refs/heads/main/koenig/kg-default-nodes/src/generate-decorator-node.ts — `hasVisibility`
https://docs.ghost.org/admin-api/posts/card-visibility — Card visibility

## MDX

### Stored document shape

"MDX allows you to use JSX in your markdown content." The page describes it as "a format that combines markdown with JSX." An MDX document may also contain JavaScript expressions in braces and ESM `import` and `export`. Default markdown is CommonMark. The document is the file: markdown and JSX are interleaved in source order.
https://mdxjs.com/docs/what-is-mdx/ — What is MDX?; Markdown for the component era; ESM

### Text versus media

Headings, paragraphs, emphasis, and links are markdown. The markdown example includes "an `![image](./image.png)`". A component is a JSX tag, which must be imported, defined locally, or passed in. The page does not define an image component, a video component, or a diagram component. Those are not in this source. A component can sit between markdown blocks, as in the `Welcome` and `Chart` examples.
https://mdxjs.com/docs/what-is-mdx/ — Markdown; JSX; ESM

"You can use markdown inlines but not blocks inside JSX if the text and tags are on the same line." On separate lines, the inner markdown can be a paragraph. The rule is "same line or not," "Not based on semantics of elements in HTML."
https://mdxjs.com/docs/what-is-mdx/ — Interleaving

### How the owner controls order

The component is written where it should appear in the file. The `Chart` example is an ESM import followed by `<Chart data={population} ... />` in the body. Wrapping a markdown block in a tag fails when the opening and closing tags fall in different markdown blocks.
https://mdxjs.com/docs/what-is-mdx/ — ESM; Interleaving

### Official UI

Not specified.

### Hard or out of scope

Indented code is a paragraph, not a code block, so that components can be indented. Autolinks do not work. HTML syntax does not work; JSX replaces it. A raw `<` or `{` must be escaped. The page does not discuss video files or diagrams.
https://mdxjs.com/docs/what-is-mdx/ — Markdown

## WHATWG content model

### The `video` element

Categories include flow content, phrasing content, and embedded content. If it has a `controls` attribute, it is also interactive content. It can be used "Where embedded content is expected."
https://html.spec.whatwg.org/multipage/media.html — 4.8.8 The `video` element

Content model: if it has a `src` attribute, "zero or more `track` elements, then transparent, but with no media element descendants." If it has no `src` attribute, "zero or more `source` elements, then zero or more `track` elements, then transparent, but with no media element descendants."
https://html.spec.whatwg.org/multipage/media.html — 4.8.8 The `video` element

`src` is "Address of the resource." `controls` is "Show user agent controls." "A `video` element is used for playing videos or movies, and audio files with captions." "User agents should not show this content to the user; it is intended for older web browsers which do not support `video`."
https://html.spec.whatwg.org/multipage/media.html — 4.8.8 The `video` element

When a `source` element's parent is a media element, "The `src` attribute gives the URL of the media resource" and "This attribute must be present."
https://html.spec.whatwg.org/multipage/embedded-content.html — 4.8.2 The `source` element

The video section does not use the phrase "document order." The content model does order `source` children before `track` children when there is no `src`.

### The `img` element

Categories include flow content, phrasing content, and embedded content. It can be used "Where embedded content is expected" and as a child of a `picture` element, after all `source` elements. Content model: "Nothing." `src` is "Address of the resource." `alt` is "Replacement text for use when images are not available."
https://html.spec.whatwg.org/multipage/embedded-content.html — 4.8.3 The `img` element

### `figure` and `figcaption`

`figure` is flow content and can be used "Where flow content is expected." Content model: one `figcaption` followed by flow content, or flow content followed by one `figcaption`, or flow content. "The `figure` element represents some flow content, optionally with a caption, that is self-contained (like a complete sentence) and is typically referenced as a single unit from the main flow of the document." "The element can thus be used to annotate illustrations, diagrams, photos, code listings, etc." "A `figure` element's contents are part of the surrounding flow."
https://html.spec.whatwg.org/multipage/grouping-content.html — 4.4.12 The `figure` element

`figcaption` has categories "None." It is used "As the first or last child of a `figure` element." Its content model is flow content. It "represents a caption or legend for the rest of the contents of the `figcaption` element's parent `figure` element, if any."
https://html.spec.whatwg.org/multipage/grouping-content.html — 4.4.13 The `figcaption` element

This is the only source in this note that names diagrams. It names them as content a `figure` may annotate. It does not define a diagram element.

## Single writer, self-hosted

These sources do not say "one writer" and do not describe a self-hosted deployment. They do say where the document and the media address live.

ProseMirror's document is the node tree, serializable with `toJSON`. An image node's example attributes are alt text and "the URL of the image." Where that document or those bytes are stored is not in this source.
https://prosemirror.net/docs/guide/ — Serialization and Parsing; Data structures

Editor.js `save()` returns the `blocks` JSON, and "you can send this data to the backend for processing and saving." The image samples store a URL in `data.url` or `data.file.url`, not the image bytes. Where the bytes are stored is not in the pages opened.
https://editorjs.io/saving-data — Saving data; Output data format
https://editorjs.io/ — Clean JSON Output

Lexical: the application supplies storage. The saved document is `editor.getEditorState().toJSON()`. The video example stores a video id in node state. Where the bytes for that id live is not in this source.
https://lexical.dev/docs/intro — What can you build?; Editor state
https://lexical.dev/docs/concepts/decorators — State and serialization

Ghost: card `exportJSON` is "saved to the database." Image and video store a `src` URL, and a `data:` URL is replaced with the string `'<base64String>'` on export. URL fields can be rewritten to `__GHOST_URL__/relative/path/` so the database need not change when the URL changes. Theme examples show an image path `/content/images/2021/03/coastline.jpg` and a video `src` of `https://example.com/video.mp4`. Those are example output URLs. A directory layout for the bytes is not in these sources.
https://github.com/TryGhost/Ghost/raw/refs/heads/main/koenig/kg-default-nodes/src/generate-decorator-node.ts — `exportJSON`; `urlTransformMap`
https://github.com/TryGhost/Ghost/raw/refs/heads/main/koenig/kg-default-nodes/src/nodes/image/ImageNode.ts — `exportJSON`
https://github.com/TryGhost/Ghost/raw/refs/heads/main/koenig/kg-default-nodes/src/nodes/video/VideoNode.ts — `exportJSON`
https://docs.ghost.org/themes/content — Responsive image sizes; Video upload card

MDX stores the document as the MDX file. The image example is a relative path, `./image.png`, written in that file. Where the file and the image bytes are hosted is not in this source.
https://mdxjs.com/docs/what-is-mdx/ — Markdown

HTML `video`, `source`, and `img` point at a resource by URL (`src`). The `img` content model is nothing, so the image is not a child of the element. Where the resource is hosted is not in these sections.
https://html.spec.whatwg.org/multipage/media.html — 4.8.8 The `video` element
https://html.spec.whatwg.org/multipage/embedded-content.html — 4.8.2 The `source` element; 4.8.3 The `img` element

## Could not verify

- `https://lexical.dev/docs/concepts/node` returned 404. Node facts are from `https://lexical.dev/docs/concepts/nodes`.
- `https://lexical.dev/docs/` returned 404. The intro at `https://lexical.dev/docs/intro` loaded.
- `https://lexical.dev/docs/concepts/serialization` returned 404. Serialization claims are only what the intro and the editor-state page say about `toJSON`.
- `https://editorjs.io/image` returned 404. Image facts are from the homepage sample and from `https://editorjs.io/the-first-plugin`.
- `https://github.com/editor-js/image` and `https://github.com/editor-js/embed` are where getting-started points for those tools. They were not opened. Embed `data` and any video block schema from those READMEs were dropped.
- `https://github.com/TryGhost/Koenig/blob/main/README.md` and the GitHub HTML for `TryGhost/Ghost` and `codex-team/editor.js` came back without a README body. The Koenig raw README loaded and pointed at `Ghost/tree/main/koenig`. Editor.js claims are from editorjs.io only.
- No diagram node was found in the ProseMirror guide, the Editor.js pages opened, the Lexical pages opened, Ghost `DEFAULT_NODES`, or the MDX page. The claim that any of those systems has a diagram block was dropped. The WHATWG `figure` section does mention diagrams.
- The phrase "document order" is not in the video element section, so it was not used as a spec term.
