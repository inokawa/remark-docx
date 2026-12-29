[**API**](../../API.md)

***

# Type Alias: RemarkDocxPlugin

> **RemarkDocxPlugin** = (`ctx`) => `Promise`\<`NodeBuilders` & `object`\>

Defined in: [src/mdast-util-to-docx.ts:194](https://github.com/inokawa/remark-docx/blob/c0baf888270a3fbe0e3885e26df5670c49bff7a9/src/mdast-util-to-docx.ts#L194)

## Parameters

### ctx

`Readonly`\<\{ `root`: `mdast.Root`; `file`: `VFile`; `warn`: `WarnFn`; `images`: `Map`\<`string`, `DocxImageData`\>; `readImage`: (`data`, `name`) => `Promise`\<`DocxImageData` \| `undefined`\>; \}\>

## Returns

`Promise`\<`NodeBuilders` & `object`\>
