[**API**](../../API.md)

***

# Interface: DocxOptions

Defined in: [src/mdast-util-to-docx.ts:127](https://github.com/inokawa/remark-docx/blob/1656503664f826cee92f50f30d2db9ef9f0886e2/src/mdast-util-to-docx.ts#L127)

## Extends

- `Pick`\<`IPropertiesOptions`, `"title"` \| `"subject"` \| `"creator"` \| `"keywords"` \| `"description"` \| `"styles"` \| `"background"`\>

## Properties

### size?

> `optional` **size?**: `object`

Defined in: [src/mdast-util-to-docx.ts:141](https://github.com/inokawa/remark-docx/blob/1656503664f826cee92f50f30d2db9ef9f0886e2/src/mdast-util-to-docx.ts#L141)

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

Defined in: [src/mdast-util-to-docx.ts:146](https://github.com/inokawa/remark-docx/blob/1656503664f826cee92f50f30d2db9ef9f0886e2/src/mdast-util-to-docx.ts#L146)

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

Defined in: [src/mdast-util-to-docx.ts:187](https://github.com/inokawa/remark-docx/blob/1656503664f826cee92f50f30d2db9ef9f0886e2/src/mdast-util-to-docx.ts#L187)

Page orientation.

#### Default

```ts
"portrait"
```

***

### columns?

> `optional` **columns?**: `number`

Defined in: [src/mdast-util-to-docx.ts:192](https://github.com/inokawa/remark-docx/blob/1656503664f826cee92f50f30d2db9ef9f0886e2/src/mdast-util-to-docx.ts#L192)

Number of page columns.

#### Default

```ts
1
```

***

### spacing?

> `optional` **spacing?**: `Length`

Defined in: [src/mdast-util-to-docx.ts:197](https://github.com/inokawa/remark-docx/blob/1656503664f826cee92f50f30d2db9ef9f0886e2/src/mdast-util-to-docx.ts#L197)

Spacing after Paragraphs in twip (1 twip == 1/1440 inch) or with a unit.

#### Default

```ts
0
```

***

### direction?

> `optional` **direction?**: `"ltr"` \| `"rtl"` \| `"vertical"`

Defined in: [src/mdast-util-to-docx.ts:202](https://github.com/inokawa/remark-docx/blob/1656503664f826cee92f50f30d2db9ef9f0886e2/src/mdast-util-to-docx.ts#L202)

Direction of texts.

#### Default

```ts
"ltr"
```

***

### orderedListFormat?

> `optional` **orderedListFormat?**: `ListFormat`[]

Defined in: [src/mdast-util-to-docx.ts:207](https://github.com/inokawa/remark-docx/blob/1656503664f826cee92f50f30d2db9ef9f0886e2/src/mdast-util-to-docx.ts#L207)

An option to override the text format of ordered list.
See https://docx.js.org/#/usage/numbering?id=level-options for more details.

***

### thematicBreak?

> `optional` **thematicBreak?**: `ThematicBreakType`

Defined in: [src/mdast-util-to-docx.ts:216](https://github.com/inokawa/remark-docx/blob/1656503664f826cee92f50f30d2db9ef9f0886e2/src/mdast-util-to-docx.ts#L216)

An option to select how thematicBreak works.

- "page": Page Break
- "section": Section Break
- "line": Horizontal line

#### Default

```ts
"page"
```

***

### cover?

> `optional` **cover?**: `boolean`

Defined in: [src/mdast-util-to-docx.ts:222](https://github.com/inokawa/remark-docx/blob/1656503664f826cee92f50f30d2db9ef9f0886e2/src/mdast-util-to-docx.ts#L222)

Treat the contents before the first thematicBreak as a cover page.
The next page starts after it as page 1, with the table of contents if `toc` is set. `pageNumbers`, `lineNumbers` and `columns` are not applied to it.
Its h1 is in the Title style of Word, which is not listed in the table of contents.

***

### toc?

> `optional` **toc?**: `boolean` \| `TocOptions`

Defined in: [src/mdast-util-to-docx.ts:227](https://github.com/inokawa/remark-docx/blob/1656503664f826cee92f50f30d2db9ef9f0886e2/src/mdast-util-to-docx.ts#L227)

Insert a table of contents generated from headings at the beginning of the document, or after the cover page.
Its page numbers are written with `estimatePageNumbers` of `docx/layout`. See https://docx.js.org/#/usage/table-of-contents for details.

***

### pageNumbers?

> `optional` **pageNumbers?**: `boolean`

Defined in: [src/mdast-util-to-docx.ts:231](https://github.com/inokawa/remark-docx/blob/1656503664f826cee92f50f30d2db9ef9f0886e2/src/mdast-util-to-docx.ts#L231)

Show the current page number in a centered footer.

***

### lineNumbers?

> `optional` **lineNumbers?**: `boolean`

Defined in: [src/mdast-util-to-docx.ts:235](https://github.com/inokawa/remark-docx/blob/1656503664f826cee92f50f30d2db9ef9f0886e2/src/mdast-util-to-docx.ts#L235)

Show line numbers in the margin, continuously through the document.

***

### protection?

> `optional` **protection?**: `object`

Defined in: [src/mdast-util-to-docx.ts:240](https://github.com/inokawa/remark-docx/blob/1656503664f826cee92f50f30d2db9ef9f0886e2/src/mdast-util-to-docx.ts#L240)

Limit what people can change in Word.
See https://docx.js.org/#/usage/document-protection for details.

#### type

> **type**: `"comments"` \| `"readOnly"` \| `"trackedChanges"`

#### password?

> `optional` **password?**: `string`

***

### image?

> `optional` **image?**: `boolean` \| [`ImageOptions`](ImageOptions.md)

Defined in: [src/mdast-util-to-docx.ts:249](https://github.com/inokawa/remark-docx/blob/1656503664f826cee92f50f30d2db9ef9f0886e2/src/mdast-util-to-docx.ts#L249)

Embed images of `image` / `imageReference` nodes and of html. `png`, `jpg`, `gif`, `bmp` and `svg` are supported.
Images are not embedded if not set.

***

### plugins?

> `optional` **plugins?**: [`RemarkDocxPlugin`](../type-aliases/RemarkDocxPlugin.md)[]

Defined in: [src/mdast-util-to-docx.ts:253](https://github.com/inokawa/remark-docx/blob/1656503664f826cee92f50f30d2db9ef9f0886e2/src/mdast-util-to-docx.ts#L253)

Plugins to customize how mdast nodes are compiled.

***

### title?

> `readonly` `optional` **title?**: `string`

Defined in: node\_modules/docx/dist/index.d.ts:7584

#### Inherited from

`Pick.title`

***

### subject?

> `readonly` `optional` **subject?**: `string`

Defined in: node\_modules/docx/dist/index.d.ts:7585

#### Inherited from

`Pick.subject`

***

### creator?

> `readonly` `optional` **creator?**: `string`

Defined in: node\_modules/docx/dist/index.d.ts:7586

#### Inherited from

`Pick.creator`

***

### keywords?

> `readonly` `optional` **keywords?**: `string`

Defined in: node\_modules/docx/dist/index.d.ts:7587

#### Inherited from

`Pick.keywords`

***

### description?

> `readonly` `optional` **description?**: `string`

Defined in: node\_modules/docx/dist/index.d.ts:7588

#### Inherited from

`Pick.description`

***

### styles?

> `readonly` `optional` **styles?**: `IStylesOptions`

Defined in: node\_modules/docx/dist/index.d.ts:7592

#### Inherited from

`Pick.styles`

***

### background?

> `readonly` `optional` **background?**: `IDocumentBackgroundOptions`

Defined in: node\_modules/docx/dist/index.d.ts:7597

#### Inherited from

`Pick.background`
