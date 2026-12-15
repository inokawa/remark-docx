[**API**](../../API.md)

***

# Interface: DocxOptions

Defined in: [src/mdast-util-to-docx.ts:107](https://github.com/inokawa/remark-docx/blob/5d47330be4f5349b455cff10095f365884fb5fb2/src/mdast-util-to-docx.ts#L107)

## Extends

- `Pick`\<`IPropertiesOptions`, `"title"` \| `"subject"` \| `"creator"` \| `"keywords"` \| `"description"` \| `"styles"` \| `"background"`\>

## Properties

### size?

> `optional` **size?**: `object`

Defined in: [src/mdast-util-to-docx.ts:121](https://github.com/inokawa/remark-docx/blob/5d47330be4f5349b455cff10095f365884fb5fb2/src/mdast-util-to-docx.ts#L121)

Page size defined in twip (1 twip == 1/1440 inch).

#### width?

> `optional` **width?**: `number`

#### height?

> `optional` **height?**: `number`

#### Default

A4 (sectionPageSizeDefaults)

***

### margin?

> `optional` **margin?**: `object`

Defined in: [src/mdast-util-to-docx.ts:126](https://github.com/inokawa/remark-docx/blob/5d47330be4f5349b455cff10095f365884fb5fb2/src/mdast-util-to-docx.ts#L126)

Page margin defined in twip (1 twip == 1/1440 inch).

#### top?

> `optional` **top?**: `number`

Top margin.

##### Default

```ts
1440
```

#### left?

> `optional` **left?**: `number`

Left margin.

##### Default

```ts
1440
```

#### bottom?

> `optional` **bottom?**: `number`

Bottom margin.

##### Default

```ts
1440
```

#### right?

> `optional` **right?**: `number`

Right margin.

##### Default

```ts
1440
```

#### header?

> `optional` **header?**: `number`

Distance from the top edge to the header.

##### Default

```ts
708
```

#### footer?

> `optional` **footer?**: `number`

Distance from the bottom edge to the footer.

##### Default

```ts
708
```

#### gutter?

> `optional` **gutter?**: `number`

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

Defined in: [src/mdast-util-to-docx.ts:167](https://github.com/inokawa/remark-docx/blob/5d47330be4f5349b455cff10095f365884fb5fb2/src/mdast-util-to-docx.ts#L167)

Page orientation.

#### Default

```ts
"portrait"
```

***

### columns?

> `optional` **columns?**: `number`

Defined in: [src/mdast-util-to-docx.ts:172](https://github.com/inokawa/remark-docx/blob/5d47330be4f5349b455cff10095f365884fb5fb2/src/mdast-util-to-docx.ts#L172)

Number of page columns.

#### Default

```ts
1
```

***

### spacing?

> `optional` **spacing?**: `number`

Defined in: [src/mdast-util-to-docx.ts:177](https://github.com/inokawa/remark-docx/blob/5d47330be4f5349b455cff10095f365884fb5fb2/src/mdast-util-to-docx.ts#L177)

Spacing after Paragraphs in twip (1 twip == 1/1440 inch).

#### Default

```ts
0
```

***

### direction?

> `optional` **direction?**: `"ltr"` \| `"rtl"` \| `"vertical"`

Defined in: [src/mdast-util-to-docx.ts:182](https://github.com/inokawa/remark-docx/blob/5d47330be4f5349b455cff10095f365884fb5fb2/src/mdast-util-to-docx.ts#L182)

Direction of texts.

#### Default

```ts
"ltr"
```

***

### orderedListFormat?

> `optional` **orderedListFormat?**: `ListFormat`[]

Defined in: [src/mdast-util-to-docx.ts:187](https://github.com/inokawa/remark-docx/blob/5d47330be4f5349b455cff10095f365884fb5fb2/src/mdast-util-to-docx.ts#L187)

An option to override the text format of ordered list.
See https://docx.js.org/#/usage/numbering?id=level-options for more details.

***

### thematicBreak?

> `optional` **thematicBreak?**: `ThematicBreakType`

Defined in: [src/mdast-util-to-docx.ts:196](https://github.com/inokawa/remark-docx/blob/5d47330be4f5349b455cff10095f365884fb5fb2/src/mdast-util-to-docx.ts#L196)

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

Defined in: [src/mdast-util-to-docx.ts:201](https://github.com/inokawa/remark-docx/blob/5d47330be4f5349b455cff10095f365884fb5fb2/src/mdast-util-to-docx.ts#L201)

Insert a table of contents generated from headings at the beginning of the document.
Its page numbers are written with `estimatePageNumbers` of `docx/layout`. See https://docx.js.org/#/usage/table-of-contents for details.

***

### pageNumbers?

> `optional` **pageNumbers?**: `boolean`

Defined in: [src/mdast-util-to-docx.ts:205](https://github.com/inokawa/remark-docx/blob/5d47330be4f5349b455cff10095f365884fb5fb2/src/mdast-util-to-docx.ts#L205)

Show the current page number in a centered footer.

***

### lineNumbers?

> `optional` **lineNumbers?**: `boolean`

Defined in: [src/mdast-util-to-docx.ts:209](https://github.com/inokawa/remark-docx/blob/5d47330be4f5349b455cff10095f365884fb5fb2/src/mdast-util-to-docx.ts#L209)

Show line numbers in the margin, continuously through the document.

***

### protection?

> `optional` **protection?**: `object`

Defined in: [src/mdast-util-to-docx.ts:214](https://github.com/inokawa/remark-docx/blob/5d47330be4f5349b455cff10095f365884fb5fb2/src/mdast-util-to-docx.ts#L214)

Limit what people can change in Word.
See https://docx.js.org/#/usage/document-protection for details.

#### type

> **type**: `"comments"` \| `"readOnly"` \| `"trackedChanges"`

#### password?

> `optional` **password?**: `string`

***

### image?

> `optional` **image?**: `boolean` \| [`ImageOptions`](ImageOptions.md)

Defined in: [src/mdast-util-to-docx.ts:223](https://github.com/inokawa/remark-docx/blob/5d47330be4f5349b455cff10095f365884fb5fb2/src/mdast-util-to-docx.ts#L223)

Embed images of `image` / `imageReference` nodes and of html. `png`, `jpg`, `gif`, `bmp` and `svg` are supported.
Images are not embedded if not set.

***

### plugins?

> `optional` **plugins?**: [`RemarkDocxPlugin`](../type-aliases/RemarkDocxPlugin.md)[]

Defined in: [src/mdast-util-to-docx.ts:227](https://github.com/inokawa/remark-docx/blob/5d47330be4f5349b455cff10095f365884fb5fb2/src/mdast-util-to-docx.ts#L227)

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
