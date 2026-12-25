[**API**](../../API.md)

***

# Interface: DocxOptions

Defined in: [src/mdast-util-to-docx.ts:233](https://github.com/inokawa/remark-docx/blob/5fafe056135e96c2e0acfe11974774d2f4ab803f/src/mdast-util-to-docx.ts#L233)

## Extends

- `Pick`\<`IPropertiesOptions`, `"title"` \| `"subject"` \| `"creator"` \| `"keywords"` \| `"description"` \| `"styles"` \| `"background"`\>

## Properties

### size?

> `optional` **size?**: `object`

Defined in: [src/mdast-util-to-docx.ts:247](https://github.com/inokawa/remark-docx/blob/5fafe056135e96c2e0acfe11974774d2f4ab803f/src/mdast-util-to-docx.ts#L247)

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

Defined in: [src/mdast-util-to-docx.ts:252](https://github.com/inokawa/remark-docx/blob/5fafe056135e96c2e0acfe11974774d2f4ab803f/src/mdast-util-to-docx.ts#L252)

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

Defined in: [src/mdast-util-to-docx.ts:293](https://github.com/inokawa/remark-docx/blob/5fafe056135e96c2e0acfe11974774d2f4ab803f/src/mdast-util-to-docx.ts#L293)

Page orientation.

#### Default

```ts
"portrait"
```

***

### columns?

> `optional` **columns?**: `number`

Defined in: [src/mdast-util-to-docx.ts:298](https://github.com/inokawa/remark-docx/blob/5fafe056135e96c2e0acfe11974774d2f4ab803f/src/mdast-util-to-docx.ts#L298)

Number of page columns.

#### Default

```ts
1
```

***

### spacing?

> `optional` **spacing?**: `Length`

Defined in: [src/mdast-util-to-docx.ts:303](https://github.com/inokawa/remark-docx/blob/5fafe056135e96c2e0acfe11974774d2f4ab803f/src/mdast-util-to-docx.ts#L303)

Spacing after Paragraphs in twip (1 twip == 1/1440 inch) or with a unit.

#### Default

```ts
0
```

***

### direction?

> `optional` **direction?**: `DirectionType`

Defined in: [src/mdast-util-to-docx.ts:308](https://github.com/inokawa/remark-docx/blob/5fafe056135e96c2e0acfe11974774d2f4ab803f/src/mdast-util-to-docx.ts#L308)

Direction of texts.

#### Default

```ts
"ltr"
```

***

### orderedListFormat?

> `optional` **orderedListFormat?**: `ListFormat`[]

Defined in: [src/mdast-util-to-docx.ts:313](https://github.com/inokawa/remark-docx/blob/5fafe056135e96c2e0acfe11974774d2f4ab803f/src/mdast-util-to-docx.ts#L313)

An option to override the text format of ordered list.
See https://docx.js.org/#/usage/numbering?id=level-options for more details.

***

### thematicBreak?

> `optional` **thematicBreak?**: `ThematicBreakType`

Defined in: [src/mdast-util-to-docx.ts:322](https://github.com/inokawa/remark-docx/blob/5fafe056135e96c2e0acfe11974774d2f4ab803f/src/mdast-util-to-docx.ts#L322)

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

Defined in: [src/mdast-util-to-docx.ts:328](https://github.com/inokawa/remark-docx/blob/5fafe056135e96c2e0acfe11974774d2f4ab803f/src/mdast-util-to-docx.ts#L328)

Treat the contents before the first thematicBreak as a cover page.
The next page starts after it as page 1, with the table of contents if `toc` is set. `pageNumbers`, `lineNumbers` and `columns` are not applied to it.
Its h1 is in the Title style of Word, which is not listed in the table of contents.

***

### toc?

> `optional` **toc?**: `boolean` \| `TocOptions`

Defined in: [src/mdast-util-to-docx.ts:333](https://github.com/inokawa/remark-docx/blob/5fafe056135e96c2e0acfe11974774d2f4ab803f/src/mdast-util-to-docx.ts#L333)

Insert a table of contents generated from headings at the beginning of the document, or after the cover page.
Its page numbers are written with `estimatePageNumbersWith({ guess: true })` of `docx/layout`. See https://docx.js.org/#/usage/table-of-contents for details.

***

### pageNumbers?

> `optional` **pageNumbers?**: `boolean`

Defined in: [src/mdast-util-to-docx.ts:337](https://github.com/inokawa/remark-docx/blob/5fafe056135e96c2e0acfe11974774d2f4ab803f/src/mdast-util-to-docx.ts#L337)

Show the current page number in a centered footer.

***

### lineNumbers?

> `optional` **lineNumbers?**: `boolean`

Defined in: [src/mdast-util-to-docx.ts:341](https://github.com/inokawa/remark-docx/blob/5fafe056135e96c2e0acfe11974774d2f4ab803f/src/mdast-util-to-docx.ts#L341)

Show line numbers in the margin, continuously through the document.

***

### protection?

> `optional` **protection?**: `object`

Defined in: [src/mdast-util-to-docx.ts:346](https://github.com/inokawa/remark-docx/blob/5fafe056135e96c2e0acfe11974774d2f4ab803f/src/mdast-util-to-docx.ts#L346)

Limit what people can change in Word.
See https://docx.js.org/#/usage/document-protection for details.

#### type

> **type**: `"comments"` \| `"readOnly"` \| `"trackedChanges"`

#### password?

> `optional` **password?**: `string`

***

### image?

> `optional` **image?**: `boolean` \| [`ImageOptions`](ImageOptions.md)

Defined in: [src/mdast-util-to-docx.ts:355](https://github.com/inokawa/remark-docx/blob/5fafe056135e96c2e0acfe11974774d2f4ab803f/src/mdast-util-to-docx.ts#L355)

Embed images of `image` / `imageReference` nodes and of html. `png`, `jpg`, `gif`, `bmp` and `svg` are supported.
Images are not embedded if not set.

***

### plugins?

> `optional` **plugins?**: [`RemarkDocxPlugin`](../type-aliases/RemarkDocxPlugin.md)[]

Defined in: [src/mdast-util-to-docx.ts:359](https://github.com/inokawa/remark-docx/blob/5fafe056135e96c2e0acfe11974774d2f4ab803f/src/mdast-util-to-docx.ts#L359)

Plugins to customize how mdast nodes are compiled.

***

### title?

> `readonly` `optional` **title?**: `string`

Defined in: node\_modules/docx/dist/index.d.ts:7700

#### Inherited from

`Pick.title`

***

### subject?

> `readonly` `optional` **subject?**: `string`

Defined in: node\_modules/docx/dist/index.d.ts:7701

#### Inherited from

`Pick.subject`

***

### creator?

> `readonly` `optional` **creator?**: `string`

Defined in: node\_modules/docx/dist/index.d.ts:7702

#### Inherited from

`Pick.creator`

***

### keywords?

> `readonly` `optional` **keywords?**: `string`

Defined in: node\_modules/docx/dist/index.d.ts:7703

#### Inherited from

`Pick.keywords`

***

### description?

> `readonly` `optional` **description?**: `string`

Defined in: node\_modules/docx/dist/index.d.ts:7704

#### Inherited from

`Pick.description`

***

### styles?

> `readonly` `optional` **styles?**: `IStylesOptions`

Defined in: node\_modules/docx/dist/index.d.ts:7717

#### Inherited from

`Pick.styles`

***

### background?

> `readonly` `optional` **background?**: `IDocumentBackgroundOptions`

Defined in: node\_modules/docx/dist/index.d.ts:7722

#### Inherited from

`Pick.background`
