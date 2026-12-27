[**API**](../../API.md)

***

# Interface: ImageOptions

Defined in: [src/mdast-util-to-docx.ts:205](https://github.com/inokawa/remark-docx/blob/ccf90026a5b212363b501c0d3f5c5067f51f5f5b/src/mdast-util-to-docx.ts#L205)

## Properties

### load?

> `optional` **load?**: `LoadFn`

Defined in: [src/mdast-util-to-docx.ts:210](https://github.com/inokawa/remark-docx/blob/ccf90026a5b212363b501c0d3f5c5067f51f5f5b/src/mdast-util-to-docx.ts#L210)

A function to resolve image data from url. `file` is the processed file, which can be used to resolve relative urls.

#### Default

loadWithFetch

***

### toPng?

> `optional` **toPng?**: [`ToPngFn`](../type-aliases/ToPngFn.md)

Defined in: [src/mdast-util-to-docx.ts:216](https://github.com/inokawa/remark-docx/blob/ccf90026a5b212363b501c0d3f5c5067f51f5f5b/src/mdast-util-to-docx.ts#L216)

A function to convert images to PNG. Required to embed images other than PNG, JPEG, GIF and BMP, such as SVG and WebP.
SVG is embedded with the PNG as fallback, because Word requires it. Others are embedded as PNG.
On browser, you can use [browserToPng](../variables/browserToPng.md).
