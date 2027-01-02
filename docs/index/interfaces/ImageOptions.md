[**API**](../../API.md)

***

# Interface: ImageOptions

Defined in: [src/mdast-util-to-docx.ts:213](https://github.com/inokawa/remark-docx/blob/89c767aa36cc8736a0aa40a39191efdf7462c831/src/mdast-util-to-docx.ts#L213)

## Properties

### load?

> `optional` **load?**: `LoadFn`

Defined in: [src/mdast-util-to-docx.ts:218](https://github.com/inokawa/remark-docx/blob/89c767aa36cc8736a0aa40a39191efdf7462c831/src/mdast-util-to-docx.ts#L218)

A function to resolve image data from url. `file` is the processed file, which can be used to resolve relative urls.

#### Default

loadWithFetch

***

### toPng?

> `optional` **toPng?**: [`ToPngFn`](../type-aliases/ToPngFn.md)

Defined in: [src/mdast-util-to-docx.ts:224](https://github.com/inokawa/remark-docx/blob/89c767aa36cc8736a0aa40a39191efdf7462c831/src/mdast-util-to-docx.ts#L224)

A function to convert images to PNG. Required to embed images other than PNG, JPEG, GIF and BMP, such as SVG and WebP.
SVG is embedded with the PNG as fallback, because Word requires it. Others are embedded as PNG.
On browser, you can use [browserToPng](../variables/browserToPng.md).
