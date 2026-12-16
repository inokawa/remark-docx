[**API**](../../API.md)

***

# Interface: ImageOptions

Defined in: [src/mdast-util-to-docx.ts:84](https://github.com/inokawa/remark-docx/blob/1656503664f826cee92f50f30d2db9ef9f0886e2/src/mdast-util-to-docx.ts#L84)

## Properties

### load?

> `optional` **load?**: `LoadFn`

Defined in: [src/mdast-util-to-docx.ts:89](https://github.com/inokawa/remark-docx/blob/1656503664f826cee92f50f30d2db9ef9f0886e2/src/mdast-util-to-docx.ts#L89)

A function to resolve image data from url. `file` is the processed file, which can be used to resolve relative urls.

#### Default

loadWithFetch

***

### toPng?

> `optional` **toPng?**: [`ToPngFn`](../type-aliases/ToPngFn.md)

Defined in: [src/mdast-util-to-docx.ts:95](https://github.com/inokawa/remark-docx/blob/1656503664f826cee92f50f30d2db9ef9f0886e2/src/mdast-util-to-docx.ts#L95)

A function to convert images to PNG. Required to embed images other than PNG, JPEG, GIF and BMP, such as SVG and WebP.
SVG is embedded with the PNG as fallback, because Word requires it. Others are embedded as PNG.
On browser, you can use [browserToPng](../variables/browserToPng.md).
