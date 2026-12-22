[**API**](../../API.md)

***

# Type Alias: RemarkDocxPlugin

> **RemarkDocxPlugin** = (`ctx`) => `Promise`\<`NodeBuilders`\>

Defined in: [src/mdast-util-to-docx.ts:158](https://github.com/inokawa/remark-docx/blob/7a07d5c0d6fafb3a2522c4d313ea5af8c914ad3e/src/mdast-util-to-docx.ts#L158)

## Parameters

### ctx

`Readonly`\<\{ `root`: `mdast.Root`; `file`: `VFile`; `warn`: `WarnFn`; `images`: `Map`\<`string`, `DocxImageData`\>; `readImage`: (`data`, `name`) => `Promise`\<`DocxImageData` \| `undefined`\>; \}\>

## Returns

`Promise`\<`NodeBuilders`\>
