[**API**](../../API.md)

***

# Interface: DocxOptions

Defined in: [src/mdast-util-to-docx.ts:127](https://github.com/inokawa/remark-docx/blob/c6456214624f7d3caa218a81a2a50eda58b65cec/src/mdast-util-to-docx.ts#L127)

## Extends

- `Pick`\<`IPropertiesOptions`, `"title"` \| `"subject"` \| `"creator"` \| `"keywords"` \| `"description"` \| `"styles"` \| `"background"`\>

## Properties

### size?

> `optional` **size?**: `object`

Defined in: [src/mdast-util-to-docx.ts:141](https://github.com/inokawa/remark-docx/blob/c6456214624f7d3caa218a81a2a50eda58b65cec/src/mdast-util-to-docx.ts#L141)

Page size defined in twip (1 twip == 1/1440 inch) or with a unit.

#### width?

> `optional` **width?**: `Length`

#### height?

> `optional` **height?**: `Length`

#### Default

A4 (sectionPageSizeDefaults)

***

### margin?

> `optional` **margin?**: `object`

Defined in: [src/mdast-util-to-docx.ts:146](https://github.com/inokawa/remark-docx/blob/c6456214624f7d3caa218a81a2a50eda58b65cec/src/mdast-util-to-docx.ts#L146)

Page margin defined in twip (1 twip == 1/1440 inch) or with a unit.

#### top?

> `optional` **top?**: `Length`

Top margin.

##### Default

```ts
1440
```

#### left?

> `optional` **left?**: `Length`

Left margin.

##### Default

```ts
1440
```

#### bottom?

> `optional` **bottom?**: `Length`

Bottom margin.

##### Default

```ts
1440
```

#### right?

> `optional` **right?**: `Length`

Right margin.

##### Default

```ts
1440
```

#### header?

> `optional` **header?**: `Length`

Distance from the top edge to the header.

##### Default

```ts
708
```

#### footer?

> `optional` **footer?**: `Length`

Distance from the bottom edge to the footer.

##### Default

```ts
708
```

#### gutter?

> `optional` **gutter?**: `Length`

Binding space added to the left margin.

##### Default

```ts
0
```

#### Default

sectionMarginDefaults

***

### orientation?

> `optional` **orientation?**: `"portrait"` \| `"landscape"`

Defined in: [src/mdast-util-to-docx.ts:187](https://github.com/inokawa/remark-docx/blob/c6456214624f7d3caa218a81a2a50eda58b65cec/src/mdast-util-to-docx.ts#L187)

Page orientation.

#### Default

```ts
"portrait"
```

***

### columns?

> `optional` **columns?**: `number`

Defined in: [src/mdast-util-to-docx.ts:192](https://github.com/inokawa/remark-docx/blob/c6456214624f7d3caa218a81a2a50eda58b65cec/src/mdast-util-to-docx.ts#L192)

Number of page columns.

#### Default

```ts
1
```

***

### spacing?

> `optional` **spacing?**: `Length`

Defined in: [src/mdast-util-to-docx.ts:197](https://github.com/inokawa/remark-docx/blob/c6456214624f7d3caa218a81a2a50eda58b65cec/src/mdast-util-to-docx.ts#L197)

Spacing after Paragraphs in twip (1 twip == 1/1440 inch) or with a unit.

#### Default

```ts
0
```

***

### direction?

> `optional` **direction?**: `"ltr"` \| `"rtl"` \| `"vertical"`

Defined in: [src/mdast-util-to-docx.ts:202](https://github.com/inokawa/remark-docx/blob/c6456214624f7d3caa218a81a2a50eda58b65cec/src/mdast-util-to-docx.ts#L202)

Direction of texts.

#### Default

```ts
"ltr"
```

***

### orderedListFormat?

> `optional` **orderedListFormat?**: `ListFormat`[]

Defined in: [src/mdast-util-to-docx.ts:207](https://github.com/inokawa/remark-docx/blob/c6456214624f7d3caa218a81a2a50eda58b65cec/src/mdast-util-to-docx.ts#L207)

An option to override the text format of ordered list.
See https://docx.js.org/#/usage/numbering?id=level-options for more details.

***

### thematicBreak?

> `optional` **thematicBreak?**: `ThematicBreakType`

Defined in: [src/mdast-util-to-docx.ts:216](https://github.com/inokawa/remark-docx/blob/c6456214624f7d3caa218a81a2a50eda58b65cec/src/mdast-util-to-docx.ts#L216)

An option to select how thematicBreak works.

- "page": Page Break
- "section": Section Break
- "line": Horizontal line

#### Default

```ts
"page"
```

***

### toc?

> `optional` **toc?**: `boolean` \| `TocOptions`

Defined in: [src/mdast-util-to-docx.ts:221](https://github.com/inokawa/remark-docx/blob/c6456214624f7d3caa218a81a2a50eda58b65cec/src/mdast-util-to-docx.ts#L221)

Insert a table of contents generated from headings at the beginning of the document.
Its page numbers are written with `estimatePageNumbers` of `docx/layout`. See https://docx.js.org/#/usage/table-of-contents for details.

***

### pageNumbers?

> `optional` **pageNumbers?**: `boolean`

Defined in: [src/mdast-util-to-docx.ts:225](https://github.com/inokawa/remark-docx/blob/c6456214624f7d3caa218a81a2a50eda58b65cec/src/mdast-util-to-docx.ts#L225)

Show the current page number in a centered footer.

***

### lineNumbers?

> `optional` **lineNumbers?**: `boolean`

Defined in: [src/mdast-util-to-docx.ts:229](https://github.com/inokawa/remark-docx/blob/c6456214624f7d3caa218a81a2a50eda58b65cec/src/mdast-util-to-docx.ts#L229)

Show line numbers in the margin, continuously through the document.

***

### protection?

> `optional` **protection?**: `object`

Defined in: [src/mdast-util-to-docx.ts:234](https://github.com/inokawa/remark-docx/blob/c6456214624f7d3caa218a81a2a50eda58b65cec/src/mdast-util-to-docx.ts#L234)

Limit what people can change in Word.
See https://docx.js.org/#/usage/document-protection for details.

#### type

> **type**: `"comments"` \| `"readOnly"` \| `"trackedChanges"`

#### password?

> `optional` **password?**: `string`

***

### image?

> `optional` **image?**: `boolean` \| [`ImageOptions`](ImageOptions.md)

Defined in: [src/mdast-util-to-docx.ts:243](https://github.com/inokawa/remark-docx/blob/c6456214624f7d3caa218a81a2a50eda58b65cec/src/mdast-util-to-docx.ts#L243)

Embed images of `image` / `imageReference` nodes and of html. `png`, `jpg`, `gif`, `bmp` and `svg` are supported.
Images are not embedded if not set.

***

### plugins?

> `optional` **plugins?**: [`RemarkDocxPlugin`](../type-aliases/RemarkDocxPlugin.md)[]

Defined in: [src/mdast-util-to-docx.ts:247](https://github.com/inokawa/remark-docx/blob/c6456214624f7d3caa218a81a2a50eda58b65cec/src/mdast-util-to-docx.ts#L247)

Plugins to customize how mdast nodes are compiled.

***

### title?

> `readonly` `optional` **title?**: `string`

Defined in: node\_modules/docx/dist/index.d.ts:7575

#### Inherited from

`Pick.title`

***

### subject?

> `readonly` `optional` **subject?**: `string`

Defined in: node\_modules/docx/dist/index.d.ts:7576

#### Inherited from

`Pick.subject`

***

### creator?

> `readonly` `optional` **creator?**: `string`

Defined in: node\_modules/docx/dist/index.d.ts:7577

#### Inherited from

`Pick.creator`

***

### keywords?

> `readonly` `optional` **keywords?**: `string`

Defined in: node\_modules/docx/dist/index.d.ts:7578

#### Inherited from

`Pick.keywords`

***

### description?

> `readonly` `optional` **description?**: `string`

Defined in: node\_modules/docx/dist/index.d.ts:7579

#### Inherited from

`Pick.description`

***

### styles?

> `readonly` `optional` **styles?**: `IStylesOptions`

Defined in: node\_modules/docx/dist/index.d.ts:7583

#### Inherited from

`Pick.styles`

***

### background?

> `readonly` `optional` **background?**: `IDocumentBackgroundOptions`

Defined in: node\_modules/docx/dist/index.d.ts:7592

#### Inherited from

`Pick.background`
