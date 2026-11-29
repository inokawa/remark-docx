[**API**](../../API.md)

***

# Type Alias: RemarkDocxPlugin

> **RemarkDocxPlugin** = (`ctx`) => `Promise`\<`NodeBuilders`\>

Defined in: [src/types.ts:91](https://github.com/inokawa/remark-docx/blob/9968b801e1c24cd122dc1df2a12e3410ffee48c5/src/types.ts#L91)

## Parameters

### ctx

`Readonly`\<\{ `root`: `mdast.Root`; `images`: `Map`\<`string`, `DocxImageData` \| `null`\>; `readImage`: (`data`, `name`) => `Promise`\<`DocxImageData` \| `undefined`\>; \}\>

## Returns

`Promise`\<`NodeBuilders`\>
