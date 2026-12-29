# remark-docx

![npm](https://img.shields.io/npm/v/remark-docx) ![npm](https://img.shields.io/npm/dw/remark-docx) ![check](https://github.com/inokawa/remark-docx/workflows/check/badge.svg) ![demo](https://github.com/inokawa/remark-docx/workflows/demo/badge.svg)

> [remark](https://github.com/remarkjs/remark) plugin to compile markdown to docx (Microsoft Word, Office Open XML).

- Uses [docx](https://github.com/dolanmiu/docx) for compilation, without the need for Microsoft Word, LibreOffice or pandoc.
- Works in any environment (e.g. browser, Node.js, CLI).
- Renders standard [CommonMark](https://commonmark.org/) in the built-in styles of Word, customizable with options or [HTML and CSS](https://docx.js.org/#/usage/html), and extensible with [plugins](#plugins), or [your own with directives](#custom-plugins-and-directives).
- Has options for what a finished document needs, such as a [cover page](#cover-page), table of contents, page numbers, and layouts like columns and vertical writing.
- Takes care of easy-to-miss details of Word, such as list numbering, footnotes, anchor links, table and image sizes, and RTL layout.

### Supported [mdast](https://github.com/syntax-tree/mdast) nodes

- [x] paragraph
- [x] heading
- [x] thematicBreak (rendered as Page Break / Horizontal line)
- [x] blockquote
- [x] list / listItem (task lists require [remark-gfm](https://github.com/remarkjs/remark-gfm))
- [x] table / tableRow / tableCell (requires [remark-gfm](https://github.com/remarkjs/remark-gfm))
- [x] definition
- [x] text
- [x] emphasis
- [x] strong
- [x] delete (requires [remark-gfm](https://github.com/remarkjs/remark-gfm))
- [x] inlineCode
- [x] break
- [x] link / linkReference (links to headings like `[text](#heading-text)` are resolved by [github-slugger](https://github.com/Flet/github-slugger))
- [x] footnoteReference / footnoteDefinition (requires [remark-gfm](https://github.com/remarkjs/remark-gfm), rendered as Footnotes / Endnotes)
- [x] image / imageReference (requires [`image` option](#image))
- [x] html (see [supported HTML](https://docx.js.org/#/usage/html))
- [x] code ([plugin](#code))
- [x] math / inlineMath (requires [remark-math](https://github.com/remarkjs/remark-math), supports [LaTeX](https://docx.js.org/#/usage/math-latex) only)

## Demo

https://inokawa.github.io/remark-docx/

## Install

```sh
npm install remark-docx
```

## Getting started

The result is a `Uint8Array` in [`file.value`](https://github.com/unifiedjs/unified#processorprocessfile-done). Warnings are reported in [`file.messages`](https://github.com/vfile/vfile#filemessages).

### Browser

```ts
import { unified } from "unified";
import markdown from "remark-parse";
import docx from "remark-docx";
import { saveAs } from "file-saver";

const processor = unified().use(markdown).use(docx);

const text = "# hello world";

(async () => {
  const file = await processor.process(text);
  const uint8Array = file.value;
  saveAs(new Blob([uint8Array as BlobPart]), "example.docx");
})();
```

### Node.js

```ts
import { unified } from "unified";
import markdown from "remark-parse";
import docx from "remark-docx";
import * as fs from "fs";

const processor = unified().use(markdown).use(docx);

const text = "# hello world";

(async () => {
  const file = await processor.process(text);
  const uint8Array = file.value;
  fs.writeFileSync("example.docx", uint8Array);
})();
```

### CLI

See [remark-cli](https://github.com/remarkjs/remark/tree/main/packages/remark-cli) for usage.

```sh
npm install remark-cli
npx remark input.md --use remark-docx --output output.docx
```

To embed local images, use [remark-embed-images](https://github.com/remarkjs/remark-embed-images) with `image` option.

```sh
npx remark input.md --use remark-embed-images --use remark-docx=image:true --output output.docx
```

## Style

Set `styles.default` option to change fonts, sizes, colors and spacing. It is merged into the default styles, so set only what to change.

```javascript
import docx, { toTwip } from "remark-docx";

const processor = unified()
  .use(markdown)
  .use(docx, {
    styles: {
      default: {
        // Base of all texts. Headings have their own size, color and spacing
        document: {
          run: {
            font: "Georgia",
            size: 24, // in half-points, 12pt
          },
          paragraph: {
            spacing: {
              after: toTwip("6pt"), // space after paragraphs
              line: 360, // line spacing, 240 is single and 360 is 1.5
            },
          },
        },
        // Set heading2 - heading6 in the same way
        heading1: {
          run: { size: 40, bold: true, color: "000000" },
        },
      },
    },
  });
```

`run` is for text and `paragraph` is for blocks. See [docx](https://docx.js.org/#/usage/styling-with-js) for what can be set in them.

For the page itself, use `size`, `margin` and `orientation` options.

## Image

Set `image` option to embed `png`, `jpg`, `gif` and `bmp` images.

```javascript
const processor = unified().use(markdown).use(docx, { image: true });
```

Images are fetched with [fetch API](https://developer.mozilla.org/docs/Web/API/Fetch_API) by default. You can customize it with `load` option, which also receives the processed file to resolve relative urls.

```javascript
import * as fs from "node:fs/promises";
import { pathToFileURL } from "node:url";

const processor = unified()
  .use(markdown)
  .use(docx, {
    image: {
      load: (url, file) => fs.readFile(new URL(url, pathToFileURL(file.path))),
    },
  });
```

To embed other images such as `svg` and `webp`, also set `toPng` option to convert them to `png`, which Word can show. On browser, you can use `browserToPng`, which converts images that the browser can show.

```javascript
import docx, { browserToPng } from "remark-docx";

const processor = unified()
  .use(markdown)
  .use(docx, { image: { toPng: browserToPng } });
```

On other environments like Node.js, implement it by yourself.

```javascript
import sharp from "sharp";

const processor = unified()
  .use(markdown)
  .use(docx, {
    image: {
      toPng: ({ buffer }) => sharp(buffer).png().toBuffer(),
    },
  });
```

## Cover page

Write the cover page in HTML to set its layout, and place `---` after it, which is rendered as a page break by default.

```markdown
<h1 style="margin-top: 180pt; font-size: 32pt; font-weight: bold; color: #1f3864">Annual Report 2026</h1>

<p style="font-size: 16pt; color: #595959; border-bottom: 2pt solid #1f3864; padding-bottom: 12pt">Growth, Resilience and Innovation</p>

<p style="margin-top: 200pt">Example Inc.<br>Corporate Planning Division<br>January 1, 2027</p>

---

# Introduction

The body starts on the second page.
```

Set `cover` option to place the table of contents after the cover page, to omit the page number from it, and to number the next page from 1. Its h1 is in the Title style of Word, so it is not listed in the table of contents.

```javascript
const processor = unified()
  .use(markdown)
  .use(docx, { cover: true, toc: true, pageNumbers: true });
```

## Plugins

### Code

#### Syntax highlight

Syntax highlighting with [shiki](https://github.com/shikijs/shiki).

```javascript
import { unified } from "unified";
import markdown from "remark-parse";
import docx from "remark-docx";
import { shikiPlugin } from "remark-docx/plugins/shiki";

const processor = unified()
  .use(markdown)
  .use(docx, { plugins: [shikiPlugin({ theme: "dark-plus" })] });
```

#### Mermaid

Render [Mermaid](https://mermaid.js.org/) in code blocks with `mermaid` language as SVG images with [pele](https://github.com/obsidianmd/pele), which requires `toPng` like other SVG images.

```javascript
import { unified } from "unified";
import markdown from "remark-parse";
import docx from "remark-docx";
import { mermaidPlugin } from "remark-docx/plugins/mermaid";
import sharp from "sharp";

const processor = unified()
  .use(markdown)
  .use(docx, {
    image: { toPng: ({ buffer }) => sharp(buffer).png().toBuffer() },
    plugins: [mermaidPlugin()],
  });
```

#### Image

Render code blocks as images with `codeToImagePlugin`. `render` returns image data such as PNG and SVG, or `null` to leave the code block to the next plugins.

##### Graphviz

Render [Graphviz](https://graphviz.org/) in code blocks with `dot` language.

```javascript
import { unified } from "unified";
import markdown from "remark-parse";
import docx from "remark-docx";
import { codeToImagePlugin } from "remark-docx/plugins/code-to-image";
import sharp from "sharp";
import { instance } from "@viz-js/viz";

const viz = await instance();
const processor = unified()
  .use(markdown)
  .use(docx, {
    image: { toPng: ({ buffer }) => sharp(buffer).png().toBuffer() },
    plugins: [
      codeToImagePlugin({
        render: ({ lang, value }) =>
          lang === "dot"
            ? new TextEncoder().encode(
                viz.renderString(value, { format: "svg" }),
              )
            : null,
      }),
    ],
  });
```

##### Vega-Lite

Render [Vega-Lite](https://vega.github.io/vega-lite/) in code blocks with `vega-lite` language.

```javascript
import { unified } from "unified";
import markdown from "remark-parse";
import docx from "remark-docx";
import { codeToImagePlugin } from "remark-docx/plugins/code-to-image";
import sharp from "sharp";
import { View, parse } from "vega";
import { compile } from "vega-lite";

const processor = unified()
  .use(markdown)
  .use(docx, {
    image: { toPng: ({ buffer }) => sharp(buffer).png().toBuffer() },
    plugins: [
      codeToImagePlugin({
        render: async ({ lang, value }) =>
          lang === "vega-lite"
            ? new TextEncoder().encode(
                await new View(parse(compile(JSON.parse(value)).spec), {
                  renderer: "none",
                }).toSVG(),
              )
            : null,
      }),
    ],
  });
```

##### SMILES

Render [SMILES](https://en.wikipedia.org/wiki/Simplified_Molecular_Input_Line_Entry_System) in code blocks with `smiles` language, using [OpenChemLib](https://github.com/cheminfo/openchemlib-js).

```javascript
import { unified } from "unified";
import markdown from "remark-parse";
import docx from "remark-docx";
import { codeToImagePlugin } from "remark-docx/plugins/code-to-image";
import sharp from "sharp";
import { Molecule } from "openchemlib";

const processor = unified()
  .use(markdown)
  .use(docx, {
    image: { toPng: ({ buffer }) => sharp(buffer).png().toBuffer() },
    plugins: [
      codeToImagePlugin({
        render: ({ lang, value }) =>
          lang === "smiles"
            ? new TextEncoder().encode(
                Molecule.fromSmiles(value).toSVG(300, 200),
              )
            : null,
      }),
    ],
  });
```

### Custom plugins and directives

A plugin makes [docx](https://github.com/dolanmiu/docx) objects from mdast nodes, and changes the options of the whole [Document](https://docx.js.org/#/usage/document) with `$document`. So any syntax added to remark, such as the ones of [remark-directive](https://github.com/remarkjs/remark-directive), can be written as what Word has, like the comment below. See [the story](./stories/directive.ts) for more.

```markdown
The new plan starts in :comment[the **first** week of April]{text="Is this date fixed?"}.
```

```typescript
import { unified } from "unified";
import markdown from "remark-parse";
import directive from "remark-directive";
import docx, { type RemarkDocxPlugin } from "remark-docx";
import {
  CommentRangeEnd,
  CommentRangeStart,
  CommentReference,
  Paragraph,
  TextRun,
  type ICommentOptions,
} from "docx";

const commentPlugin: RemarkDocxPlugin = async () => {
  const comments: ICommentOptions[] = [];
  return {
    textDirective: (node, ctx) => {
      if (node.name !== "comment") {
        return null;
      }
      const id = comments.length;
      const { text } = node.attributes ?? {};
      comments.push({ id, children: [new Paragraph(text ?? "")] });
      return [
        new CommentRangeStart(id),
        ...ctx.render(node.children),
        new CommentRangeEnd(id),
        new TextRun({ children: [new CommentReference(id)] }),
      ];
    },
    $document: (options) => ({ ...options, comments: { children: comments } }),
  };
};

const processor = unified()
  .use(markdown)
  .use(directive)
  .use(docx, { plugins: [commentPlugin] });
```

## Documentation

- [API reference](./docs/API.md)

## Contribute

All contributions are welcome.
If you find a problem, feel free to create an [issue](https://github.com/inokawa/remark-docx/issues) or a [PR](https://github.com/inokawa/remark-docx/pulls).

### Making a Pull Request

1. Fork this repo.
2. Run `npm install`.
3. Commit your fix.
4. Add tests to cover the fix.
5. Make a PR and confirm all the CI checks passed.

## Related projects

- [remark-slate-transformer](https://github.com/inokawa/remark-slate-transformer)
- [remark-pdf](https://github.com/inokawa/remark-pdf)
