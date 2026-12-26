[**API**](../../API.md)

***

# Interface: ImageOptions

Defined in: [src/mdast-util-to-docx.ts:201](https://github.com/inokawa/remark-docx/blob/14e7d8617e599ca632d3b4880de31c4c2f2d5c53/src/mdast-util-to-docx.ts#L201)

## Properties

### load?

> `optional` **load?**: `LoadFn`

Defined in: [src/mdast-util-to-docx.ts:206](https://github.com/inokawa/remark-docx/blob/14e7d8617e599ca632d3b4880de31c4c2f2d5c53/src/mdast-util-to-docx.ts#L206)

A function to resolve image data from url. `file` is the processed file, which can be used to resolve relative urls.

#### Default

loadWithFetch

***

### toPng?

> `optional` **toPng?**: [`ToPngFn`](../type-aliases/ToPngFn.md)

Defined in: [src/mdast-util-to-docx.ts:212](https://github.com/inokawa/remark-docx/blob/14e7d8617e599ca632d3b4880de31c4c2f2d5c53/src/mdast-util-to-docx.ts#L212)

A function to convert images to PNG. Required to embed images other than PNG, JPEG, GIF and BMP, such as SVG and WebP.
SVG is embedded with the PNG as fallback, because Word requires it. Others are embedded as PNG.
On browser, you can use [browserToPng](../variables/browserToPng.md).
