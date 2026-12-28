[**API**](../../API.md)

***

# Interface: DocxOptions

Defined in: [src/mdast-util-to-docx.ts:256](https://github.com/inokawa/remark-docx/blob/9ebd3f734f9fce27f79205f2bf92da826b8511c1/src/mdast-util-to-docx.ts#L256)

## Extends

- `Pick`\<`IPropertiesOptions`, `"title"` \| `"subject"` \| `"creator"` \| `"keywords"` \| `"description"` \| `"styles"` \| `"background"`\>

## Properties

### size?

> `optional` **size?**: `object`

Defined in: [src/mdast-util-to-docx.ts:270](https://github.com/inokawa/remark-docx/blob/9ebd3f734f9fce27f79205f2bf92da826b8511c1/src/mdast-util-to-docx.ts#L270)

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

Defined in: [src/mdast-util-to-docx.ts:275](https://github.com/inokawa/remark-docx/blob/9ebd3f734f9fce27f79205f2bf92da826b8511c1/src/mdast-util-to-docx.ts#L275)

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

Defined in: [src/mdast-util-to-docx.ts:316](https://github.com/inokawa/remark-docx/blob/9ebd3f734f9fce27f79205f2bf92da826b8511c1/src/mdast-util-to-docx.ts#L316)

Page orientation.

#### Default

```ts
"portrait"
```

***

### spacing?

> `optional` **spacing?**: `Length`

Defined in: [src/mdast-util-to-docx.ts:321](https://github.com/inokawa/remark-docx/blob/9ebd3f734f9fce27f79205f2bf92da826b8511c1/src/mdast-util-to-docx.ts#L321)

Spacing after Paragraphs in twip (1 twip == 1/1440 inch) or with a unit.

#### Default

```ts
160
```

***

### direction?

> `optional` **direction?**: `DirectionType`

Defined in: [src/mdast-util-to-docx.ts:326](https://github.com/inokawa/remark-docx/blob/9ebd3f734f9fce27f79205f2bf92da826b8511c1/src/mdast-util-to-docx.ts#L326)

Direction of texts.

#### Default

```ts
"ltr"
```

***

### orderedListFormat?

> `optional` **orderedListFormat?**: `ListFormat`[]

Defined in: [src/mdast-util-to-docx.ts:332](https://github.com/inokawa/remark-docx/blob/9ebd3f734f9fce27f79205f2bf92da826b8511c1/src/mdast-util-to-docx.ts#L332)

An option to override the text format of ordered list for each level.
See https://docx.js.org/#/usage/numbering?id=level-options for more details.

#### Default

`1.`, `a.` and `i.` in turn

***

### thematicBreak?

> `optional` **thematicBreak?**: `ThematicBreakType`

Defined in: [src/mdast-util-to-docx.ts:340](https://github.com/inokawa/remark-docx/blob/9ebd3f734f9fce27f79205f2bf92da826b8511c1/src/mdast-util-to-docx.ts#L340)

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

Defined in: [src/mdast-util-to-docx.ts:348](https://github.com/inokawa/remark-docx/blob/9ebd3f734f9fce27f79205f2bf92da826b8511c1/src/mdast-util-to-docx.ts#L348)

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

Defined in: [src/mdast-util-to-docx.ts:354](https://github.com/inokawa/remark-docx/blob/9ebd3f734f9fce27f79205f2bf92da826b8511c1/src/mdast-util-to-docx.ts#L354)

Treat the contents before the first thematicBreak as a cover page.
The next page starts after it as page 1, with the table of contents if `toc` is set. `pageNumbers` and `lineNumbers` are not applied to it.
Its h1 is in the Title style of Word, which is not listed in the table of contents.

***

### toc?

> `optional` **toc?**: `boolean` \| `TocOptions`

Defined in: [src/mdast-util-to-docx.ts:359](https://github.com/inokawa/remark-docx/blob/9ebd3f734f9fce27f79205f2bf92da826b8511c1/src/mdast-util-to-docx.ts#L359)

Insert a table of contents generated from headings at the beginning of the document, or after the cover page.
Its page numbers are written with `estimatePageNumbersWith({ guess: true })` of `docx/layout`. See https://docx.js.org/#/usage/table-of-contents for details.

***

### pageNumbers?

> `optional` **pageNumbers?**: `boolean`

Defined in: [src/mdast-util-to-docx.ts:363](https://github.com/inokawa/remark-docx/blob/9ebd3f734f9fce27f79205f2bf92da826b8511c1/src/mdast-util-to-docx.ts#L363)

Show the current page number in a centered footer.

***

### lineNumbers?

> `optional` **lineNumbers?**: `boolean`

Defined in: [src/mdast-util-to-docx.ts:367](https://github.com/inokawa/remark-docx/blob/9ebd3f734f9fce27f79205f2bf92da826b8511c1/src/mdast-util-to-docx.ts#L367)

Show line numbers in the margin, continuously through the document.

***

### protection?

> `optional` **protection?**: `object`

Defined in: [src/mdast-util-to-docx.ts:372](https://github.com/inokawa/remark-docx/blob/9ebd3f734f9fce27f79205f2bf92da826b8511c1/src/mdast-util-to-docx.ts#L372)

Limit what people can change in Word.
See https://docx.js.org/#/usage/document-protection for details.

#### type

> **type**: `"comments"` \| `"readOnly"` \| `"trackedChanges"`

#### password?

> `optional` **password?**: `string`

***

### image?

> `optional` **image?**: `boolean` \| [`ImageOptions`](ImageOptions.md)

Defined in: [src/mdast-util-to-docx.ts:381](https://github.com/inokawa/remark-docx/blob/9ebd3f734f9fce27f79205f2bf92da826b8511c1/src/mdast-util-to-docx.ts#L381)

Embed images of `image` / `imageReference` nodes and of html. `png`, `jpg`, `gif`, `bmp` and `svg` are supported.
Images are not embedded if not set.

***

### plugins?

> `optional` **plugins?**: [`RemarkDocxPlugin`](../type-aliases/RemarkDocxPlugin.md)[]

Defined in: [src/mdast-util-to-docx.ts:385](https://github.com/inokawa/remark-docx/blob/9ebd3f734f9fce27f79205f2bf92da826b8511c1/src/mdast-util-to-docx.ts#L385)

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
