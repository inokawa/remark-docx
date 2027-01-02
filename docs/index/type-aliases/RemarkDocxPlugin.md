[**API**](../../API.md)

***

# Type Alias: RemarkDocxPlugin

> **RemarkDocxPlugin** = (`ctx`) => `Promise`\<`NodeBuilders` & `object`\>

Defined in: [src/mdast-util-to-docx.ts:194](https://github.com/inokawa/remark-docx/blob/89c767aa36cc8736a0aa40a39191efdf7462c831/src/mdast-util-to-docx.ts#L194)

## Parameters

### ctx

`Readonly`\<\{ `root`: `mdast.Root`; `file`: `VFile`; `warn`: `WarnFn`; `images`: `Map`\<`string`, `DocxImageData`\>; `readImage`: (`data`, `name`) => `Promise`\<`DocxImageData` \| `undefined`\>; \}\>

## Returns

`Promise`\<`NodeBuilders` & `object`\>
