[**API**](../../API.md)

***

# Type Alias: RemarkDocxPlugin

> **RemarkDocxPlugin** = (`ctx`) => `Promise`\<`NodeBuilders`\>

Defined in: [src/types.ts:93](https://github.com/inokawa/remark-docx/blob/238baf8ca9370d1c0754cc055a08b81d72dc98e7/src/types.ts#L93)

## Parameters

### ctx

`Readonly`\<\{ `root`: `mdast.Root`; `file`: `VFile`; `images`: `Map`\<`string`, `DocxImageData` \| `null`\>; `readImage`: (`data`, `name`) => `Promise`\<`DocxImageData` \| `undefined`\>; \}\>

## Returns

`Promise`\<`NodeBuilders`\>
