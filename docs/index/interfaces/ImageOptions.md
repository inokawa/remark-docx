[**API**](../../API.md)

***

# Interface: ImageOptions

Defined in: [src/mdast-util-to-docx.ts:173](https://github.com/inokawa/remark-docx/blob/7a07d5c0d6fafb3a2522c4d313ea5af8c914ad3e/src/mdast-util-to-docx.ts#L173)

## Properties

### load?

> `optional` **load?**: `LoadFn`

Defined in: [src/mdast-util-to-docx.ts:178](https://github.com/inokawa/remark-docx/blob/7a07d5c0d6fafb3a2522c4d313ea5af8c914ad3e/src/mdast-util-to-docx.ts#L178)

A function to resolve image data from url. `file` is the processed file, which can be used to resolve relative urls.

#### Default

loadWithFetch

***

### toPng?

> `optional` **toPng?**: [`ToPngFn`](../type-aliases/ToPngFn.md)

Defined in: [src/mdast-util-to-docx.ts:184](https://github.com/inokawa/remark-docx/blob/7a07d5c0d6fafb3a2522c4d313ea5af8c914ad3e/src/mdast-util-to-docx.ts#L184)

A function to convert images to PNG. Required to embed images other than PNG, JPEG, GIF and BMP, such as SVG and WebP.
SVG is embedded with the PNG as fallback, because Word requires it. Others are embedded as PNG.
On browser, you can use [browserToPng](../variables/browserToPng.md).
