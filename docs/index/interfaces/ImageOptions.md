[**API**](../../API.md)

***

# Interface: ImageOptions

Defined in: [src/mdast-util-to-docx.ts:191](https://github.com/inokawa/remark-docx/blob/e28d1085ed75fad517ef00a3d231be3edae22068/src/mdast-util-to-docx.ts#L191)

## Properties

### load?

> `optional` **load?**: `LoadFn`

Defined in: [src/mdast-util-to-docx.ts:196](https://github.com/inokawa/remark-docx/blob/e28d1085ed75fad517ef00a3d231be3edae22068/src/mdast-util-to-docx.ts#L196)

A function to resolve image data from url. `file` is the processed file, which can be used to resolve relative urls.

#### Default

loadWithFetch

***

### toPng?

> `optional` **toPng?**: [`ToPngFn`](../type-aliases/ToPngFn.md)

Defined in: [src/mdast-util-to-docx.ts:202](https://github.com/inokawa/remark-docx/blob/e28d1085ed75fad517ef00a3d231be3edae22068/src/mdast-util-to-docx.ts#L202)

A function to convert images to PNG. Required to embed images other than PNG, JPEG, GIF and BMP, such as SVG and WebP.
SVG is embedded with the PNG as fallback, because Word requires it. Others are embedded as PNG.
On browser, you can use [browserToPng](../variables/browserToPng.md).
