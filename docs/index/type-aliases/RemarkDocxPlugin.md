[**API**](../../API.md)

***

# Type Alias: RemarkDocxPlugin

> **RemarkDocxPlugin** = (`ctx`) => `Promise`\<`NodeBuilders`\>

Defined in: [src/mdast-util-to-docx.ts:186](https://github.com/inokawa/remark-docx/blob/14e7d8617e599ca632d3b4880de31c4c2f2d5c53/src/mdast-util-to-docx.ts#L186)

## Parameters

### ctx

`Readonly`\<\{ `root`: `mdast.Root`; `file`: `VFile`; `warn`: `WarnFn`; `images`: `Map`\<`string`, `DocxImageData`\>; `readImage`: (`data`, `name`) => `Promise`\<`DocxImageData` \| `undefined`\>; \}\>

## Returns

`Promise`\<`NodeBuilders`\>
