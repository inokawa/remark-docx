[**API**](../../API.md)

***

# Interface: ImageOptions

Defined in: [src/mdast-util-to-docx.ts:94](https://github.com/inokawa/remark-docx/blob/30b204b24738cf85955a90b74bf3a08923daf289/src/mdast-util-to-docx.ts#L94)

## Properties

### load?

> `optional` **load?**: `LoadFn`

Defined in: [src/mdast-util-to-docx.ts:99](https://github.com/inokawa/remark-docx/blob/30b204b24738cf85955a90b74bf3a08923daf289/src/mdast-util-to-docx.ts#L99)

A function to resolve image data from url. `file` is the processed file, which can be used to resolve relative urls.

#### Default

loadWithFetch

***

### toPng?

> `optional` **toPng?**: [`ToPngFn`](../type-aliases/ToPngFn.md)

Defined in: [src/mdast-util-to-docx.ts:105](https://github.com/inokawa/remark-docx/blob/30b204b24738cf85955a90b74bf3a08923daf289/src/mdast-util-to-docx.ts#L105)

A function to convert images to PNG. Required to embed images other than PNG, JPEG, GIF and BMP, such as SVG and WebP.
SVG is embedded with the PNG as fallback, because Word requires it. Others are embedded as PNG.
On browser, you can use [browserToPng](../variables/browserToPng.md).
