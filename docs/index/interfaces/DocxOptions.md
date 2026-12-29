[**API**](../../API.md)

***

# Interface: DocxOptions

Defined in: [src/mdast-util-to-docx.ts:259](https://github.com/inokawa/remark-docx/blob/c0baf888270a3fbe0e3885e26df5670c49bff7a9/src/mdast-util-to-docx.ts#L259)

## Extends

- `Pick`\<`IPropertiesOptions`, `"title"` \| `"subject"` \| `"creator"` \| `"keywords"` \| `"description"` \| `"styles"` \| `"background"`\>

## Properties

### size?

> `optional` **size?**: `object`

Defined in: [src/mdast-util-to-docx.ts:273](https://github.com/inokawa/remark-docx/blob/c0baf888270a3fbe0e3885e26df5670c49bff7a9/src/mdast-util-to-docx.ts#L273)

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

Defined in: [src/mdast-util-to-docx.ts:278](https://github.com/inokawa/remark-docx/blob/c0baf888270a3fbe0e3885e26df5670c49bff7a9/src/mdast-util-to-docx.ts#L278)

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

Defined in: [src/mdast-util-to-docx.ts:319](https://github.com/inokawa/remark-docx/blob/c0baf888270a3fbe0e3885e26df5670c49bff7a9/src/mdast-util-to-docx.ts#L319)

Page orientation.

#### Default

```ts
"portrait"
```

***

### direction?

> `optional` **direction?**: `DirectionType`

Defined in: [src/mdast-util-to-docx.ts:324](https://github.com/inokawa/remark-docx/blob/c0baf888270a3fbe0e3885e26df5670c49bff7a9/src/mdast-util-to-docx.ts#L324)

Direction of texts.

#### Default

```ts
"ltr"
```

***

### orderedListFormat?

> `optional` **orderedListFormat?**: `ListFormat`[]

Defined in: [src/mdast-util-to-docx.ts:330](https://github.com/inokawa/remark-docx/blob/c0baf888270a3fbe0e3885e26df5670c49bff7a9/src/mdast-util-to-docx.ts#L330)

An option to override the text format of ordered list for each level.
See https://docx.js.org/#/usage/numbering?id=level-options for more details.

#### Default

`1.`, `a.` and `i.` in turn

***

### thematicBreak?

> `optional` **thematicBreak?**: `ThematicBreakType`

Defined in: [src/mdast-util-to-docx.ts:338](https://github.com/inokawa/remark-docx/blob/c0baf888270a3fbe0e3885e26df5670c49bff7a9/src/mdast-util-to-docx.ts#L338)

An option to select how thematicBreak works.

- "page": Page Break
- "line": Horizontal line

#### Default

```ts
"page"
```

***

### footnotes?

> `optional` **footnotes?**: `FootnotesType`

Defined in: [src/mdast-util-to-docx.ts:346](https://github.com/inokawa/remark-docx/blob/c0baf888270a3fbe0e3885e26df5670c49bff7a9/src/mdast-util-to-docx.ts#L346)

An option to select how footnotes work.

- "footnote": Footnotes of Word, at the bottom of the page
- "endnote": Endnotes of Word, at the end of the document

#### Default

```ts
"footnote"
```

***

### cover?

> `optional` **cover?**: `boolean`

Defined in: [src/mdast-util-to-docx.ts:352](https://github.com/inokawa/remark-docx/blob/c0baf888270a3fbe0e3885e26df5670c49bff7a9/src/mdast-util-to-docx.ts#L352)

Treat the contents before the first thematicBreak as a cover page.
The next page starts after it as page 1, with the table of contents if `toc` is set. `pageNumbers` and `lineNumbers` are not applied to it.
Its h1 is in the Title style of Word, which is not listed in the table of contents.

***

### toc?

> `optional` **toc?**: `boolean` \| `TocOptions`

Defined in: [src/mdast-util-to-docx.ts:357](https://github.com/inokawa/remark-docx/blob/c0baf888270a3fbe0e3885e26df5670c49bff7a9/src/mdast-util-to-docx.ts#L357)

Insert a table of contents generated from headings at the beginning of the document, or after the cover page.
Its page numbers are written with `estimatePageNumbersWith({ guess: true })` of `docx/layout`. See https://docx.js.org/#/usage/table-of-contents for details.

***

### pageNumbers?

> `optional` **pageNumbers?**: `boolean`

Defined in: [src/mdast-util-to-docx.ts:361](https://github.com/inokawa/remark-docx/blob/c0baf888270a3fbe0e3885e26df5670c49bff7a9/src/mdast-util-to-docx.ts#L361)

Show the current page number in a centered footer.

***

### lineNumbers?

> `optional` **lineNumbers?**: `boolean`

Defined in: [src/mdast-util-to-docx.ts:365](https://github.com/inokawa/remark-docx/blob/c0baf888270a3fbe0e3885e26df5670c49bff7a9/src/mdast-util-to-docx.ts#L365)

Show line numbers in the margin, continuously through the document.

***

### protection?

> `optional` **protection?**: `object`

Defined in: [src/mdast-util-to-docx.ts:370](https://github.com/inokawa/remark-docx/blob/c0baf888270a3fbe0e3885e26df5670c49bff7a9/src/mdast-util-to-docx.ts#L370)

Limit what people can change in Word.
See https://docx.js.org/#/usage/document-protection for details.

#### type

> **type**: `"comments"` \| `"readOnly"` \| `"trackedChanges"`

#### password?

> `optional` **password?**: `string`

***

### image?

> `optional` **image?**: `boolean` \| [`ImageOptions`](ImageOptions.md)

Defined in: [src/mdast-util-to-docx.ts:379](https://github.com/inokawa/remark-docx/blob/c0baf888270a3fbe0e3885e26df5670c49bff7a9/src/mdast-util-to-docx.ts#L379)

Embed images of `image` / `imageReference` nodes and of html. `png`, `jpg`, `gif`, `bmp` and `svg` are supported.
Images are not embedded if not set.

***

### plugins?

> `optional` **plugins?**: [`RemarkDocxPlugin`](../type-aliases/RemarkDocxPlugin.md)[]

Defined in: [src/mdast-util-to-docx.ts:383](https://github.com/inokawa/remark-docx/blob/c0baf888270a3fbe0e3885e26df5670c49bff7a9/src/mdast-util-to-docx.ts#L383)

Plugins to customize how mdast nodes are compiled.

***

### title?

> `readonly` `optional` **title?**: `string`

Defined in: node\_modules/docx/dist/index.d.ts:7742

#### Inherited from

`Pick.title`

***

### subject?

> `readonly` `optional` **subject?**: `string`

Defined in: node\_modules/docx/dist/index.d.ts:7743

#### Inherited from

`Pick.subject`

***

### creator?

> `readonly` `optional` **creator?**: `string`

Defined in: node\_modules/docx/dist/index.d.ts:7744

#### Inherited from

`Pick.creator`

***

### keywords?

> `readonly` `optional` **keywords?**: `string`

Defined in: node\_modules/docx/dist/index.d.ts:7745

#### Inherited from

`Pick.keywords`

***

### description?

> `readonly` `optional` **description?**: `string`

Defined in: node\_modules/docx/dist/index.d.ts:7746

#### Inherited from

`Pick.description`

***

### styles?

> `readonly` `optional` **styles?**: `IStylesOptions`

Defined in: node\_modules/docx/dist/index.d.ts:7759

#### Inherited from

`Pick.styles`

***

### background?

> `readonly` `optional` **background?**: `IDocumentBackgroundOptions`

Defined in: node\_modules/docx/dist/index.d.ts:7764

#### Inherited from

`Pick.background`
