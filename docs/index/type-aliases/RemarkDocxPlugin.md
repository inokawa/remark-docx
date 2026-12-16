[**API**](../../API.md)

***

# Type Alias: RemarkDocxPlugin

> **RemarkDocxPlugin** = (`ctx`) => `Promise`\<`NodeBuilders`\>

Defined in: [src/types.ts:95](https://github.com/inokawa/remark-docx/blob/02356e269ba944d55122d8316bd000e5659cdab5/src/types.ts#L95)

## Parameters

### ctx

`Readonly`\<\{ `root`: `mdast.Root`; `file`: `VFile`; `warn`: `WarnFn`; `images`: `Map`\<`string`, `DocxImageData` \| `null`\>; `readImage`: (`data`, `name`) => `Promise`\<`DocxImageData` \| `undefined`\>; \}\>

## Returns

`Promise`\<`NodeBuilders`\>
