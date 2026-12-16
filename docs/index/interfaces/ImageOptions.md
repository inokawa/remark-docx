[**API**](../../API.md)

***

# Interface: ImageOptions

Defined in: [src/mdast-util-to-docx.ts:86](https://github.com/inokawa/remark-docx/blob/7d2b5cfa3fa24097fb8cdcfcc34d560f4e02e5ee/src/mdast-util-to-docx.ts#L86)

## Properties

### load?

> `optional` **load?**: `LoadFn`

Defined in: [src/mdast-util-to-docx.ts:91](https://github.com/inokawa/remark-docx/blob/7d2b5cfa3fa24097fb8cdcfcc34d560f4e02e5ee/src/mdast-util-to-docx.ts#L91)

A function to resolve image data from url. `file` is the processed file, which can be used to resolve relative urls.

#### Default

loadWithFetch

***

### toPng?

> `optional` **toPng?**: [`ToPngFn`](../type-aliases/ToPngFn.md)

Defined in: [src/mdast-util-to-docx.ts:97](https://github.com/inokawa/remark-docx/blob/7d2b5cfa3fa24097fb8cdcfcc34d560f4e02e5ee/src/mdast-util-to-docx.ts#L97)

A function to convert images to PNG. Required to embed images other than PNG, JPEG, GIF and BMP, such as SVG and WebP.
SVG is embedded with the PNG as fallback, because Word requires it. Others are embedded as PNG.
On browser, you can use [browserToPng](../variables/browserToPng.md).
