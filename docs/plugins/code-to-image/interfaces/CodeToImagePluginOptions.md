[**API**](../../../API.md)

***

# Interface: CodeToImagePluginOptions

Defined in: [src/plugins/code-to-image/index.ts:8](https://github.com/inokawa/remark-docx/blob/242ac7268ec0fd12986ad2e231d39cfed9f4298c/src/plugins/code-to-image/index.ts#L8)

## Properties

### render

> **render**: (`node`) => `ImageSource` \| `Promise`\<ImageSource \| null \| undefined\> \| `null` \| `undefined`

Defined in: [src/plugins/code-to-image/index.ts:14](https://github.com/inokawa/remark-docx/blob/242ac7268ec0fd12986ad2e231d39cfed9f4298c/src/plugins/code-to-image/index.ts#L14)

A function to render a "code" node to image data, such as PNG and SVG.
Images other than PNG, JPEG, GIF and BMP are converted with `toPng` of `image` option, like images in the document.
Return `null` to leave the node to other plugins, for example when its language is not the target.

#### Parameters

##### node

`Code`

#### Returns

`ImageSource` \| `Promise`\<ImageSource \| null \| undefined\> \| `null` \| `undefined`
