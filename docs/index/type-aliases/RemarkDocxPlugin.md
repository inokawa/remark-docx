[**API**](../../API.md)

***

# Type Alias: RemarkDocxPlugin

> **RemarkDocxPlugin** = (`ctx`) => `Promise`\<`NodeBuilders`\>

Defined in: [src/types.ts:92](https://github.com/inokawa/remark-docx/blob/c23f7920d14c5ec6f229728910e0eccc1111378d/src/types.ts#L92)

## Parameters

### ctx

`Readonly`\<\{ `root`: `mdast.Root`; `file`: `VFile`; `images`: `Map`\<`string`, `DocxImageData` \| `null`\>; `readImage`: (`data`, `name`) => `Promise`\<`DocxImageData` \| `undefined`\>; \}\>

## Returns

`Promise`\<`NodeBuilders`\>
