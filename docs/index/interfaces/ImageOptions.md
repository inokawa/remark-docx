[**API**](../../API.md)

***

# Interface: ImageOptions

Defined in: [src/mdast-util-to-docx.ts:93](https://github.com/inokawa/remark-docx/blob/e5121aa15d74da7b3493cadc173d3f8da87ef3fe/src/mdast-util-to-docx.ts#L93)

## Properties

### load?

> `optional` **load?**: `LoadFn`

Defined in: [src/mdast-util-to-docx.ts:98](https://github.com/inokawa/remark-docx/blob/e5121aa15d74da7b3493cadc173d3f8da87ef3fe/src/mdast-util-to-docx.ts#L98)

A function to resolve image data from url. `file` is the processed file, which can be used to resolve relative urls.

#### Default

loadWithFetch

***

### toPng?

> `optional` **toPng?**: [`ToPngFn`](../type-aliases/ToPngFn.md)

Defined in: [src/mdast-util-to-docx.ts:104](https://github.com/inokawa/remark-docx/blob/e5121aa15d74da7b3493cadc173d3f8da87ef3fe/src/mdast-util-to-docx.ts#L104)

A function to convert images to PNG. Required to embed images other than PNG, JPEG, GIF and BMP, such as SVG and WebP.
SVG is embedded with the PNG as fallback, because Word requires it. Others are embedded as PNG.
On browser, you can use [browserToPng](../variables/browserToPng.md).
