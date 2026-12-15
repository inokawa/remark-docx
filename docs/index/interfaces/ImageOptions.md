[**API**](../../API.md)

***

# Interface: ImageOptions

Defined in: [src/mdast-util-to-docx.ts:76](https://github.com/inokawa/remark-docx/blob/5d47330be4f5349b455cff10095f365884fb5fb2/src/mdast-util-to-docx.ts#L76)

## Properties

### load?

> `optional` **load?**: `LoadFn`

Defined in: [src/mdast-util-to-docx.ts:81](https://github.com/inokawa/remark-docx/blob/5d47330be4f5349b455cff10095f365884fb5fb2/src/mdast-util-to-docx.ts#L81)

A function to resolve image data from url. `file` is the processed file, which can be used to resolve relative urls.

#### Default

loadWithFetch

***

### toPng?

> `optional` **toPng?**: [`ToPngFn`](../type-aliases/ToPngFn.md)

Defined in: [src/mdast-util-to-docx.ts:87](https://github.com/inokawa/remark-docx/blob/5d47330be4f5349b455cff10095f365884fb5fb2/src/mdast-util-to-docx.ts#L87)

A function to convert images to PNG. Required to embed images other than PNG, JPEG, GIF and BMP, such as SVG and WebP.
SVG is embedded with the PNG as fallback, because Word requires it. Others are embedded as PNG.
On browser, you can use [browserToPng](../variables/browserToPng.md).
