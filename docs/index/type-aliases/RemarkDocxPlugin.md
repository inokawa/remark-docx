[**API**](../../API.md)

***

# Type Alias: RemarkDocxPlugin

> **RemarkDocxPlugin** = (`ctx`) => `Promise`\<`NodeBuilders` & `object`\>

Defined in: [src/mdast-util-to-docx.ts:186](https://github.com/inokawa/remark-docx/blob/ccf90026a5b212363b501c0d3f5c5067f51f5f5b/src/mdast-util-to-docx.ts#L186)

## Parameters

### ctx

`Readonly`\<\{ `root`: `mdast.Root`; `file`: `VFile`; `warn`: `WarnFn`; `images`: `Map`\<`string`, `DocxImageData`\>; `readImage`: (`data`, `name`) => `Promise`\<`DocxImageData` \| `undefined`\>; \}\>

## Returns

`Promise`\<`NodeBuilders` & `object`\>
