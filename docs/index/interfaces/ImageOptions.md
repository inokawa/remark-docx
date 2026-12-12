[**API**](../../API.md)

***

# Interface: ImageOptions

Defined in: [src/mdast-util-to-docx.ts:72](https://github.com/inokawa/remark-docx/blob/238baf8ca9370d1c0754cc055a08b81d72dc98e7/src/mdast-util-to-docx.ts#L72)

## Properties

### load?

> `optional` **load?**: `LoadFn`

Defined in: [src/mdast-util-to-docx.ts:77](https://github.com/inokawa/remark-docx/blob/238baf8ca9370d1c0754cc055a08b81d72dc98e7/src/mdast-util-to-docx.ts#L77)

A function to resolve image data from url. `file` is the processed file, which can be used to resolve relative urls.

#### Default

loadWithFetch

***

### toPng?

> `optional` **toPng?**: [`ToPngFn`](../type-aliases/ToPngFn.md)

Defined in: [src/mdast-util-to-docx.ts:83](https://github.com/inokawa/remark-docx/blob/238baf8ca9370d1c0754cc055a08b81d72dc98e7/src/mdast-util-to-docx.ts#L83)

A function to convert images to PNG. Required to embed images other than PNG, JPEG, GIF and BMP, such as SVG and WebP.
SVG is embedded with the PNG as fallback, because Word requires it. Others are embedded as PNG.
On browser, you can use [browserToPng](../variables/browserToPng.md).
