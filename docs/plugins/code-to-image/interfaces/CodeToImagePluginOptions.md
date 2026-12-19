[**API**](../../../API.md)

***

# Interface: CodeToImagePluginOptions

Defined in: [src/plugins/code-to-image/index.ts:7](https://github.com/inokawa/remark-docx/blob/9d2191057aacb2fb24e4553f9d3f3526c832175f/src/plugins/code-to-image/index.ts#L7)

## Properties

### render

> **render**: (`node`) => `ImageSource` \| `Promise`\<ImageSource \| null \| undefined\> \| `null` \| `undefined`

Defined in: [src/plugins/code-to-image/index.ts:13](https://github.com/inokawa/remark-docx/blob/9d2191057aacb2fb24e4553f9d3f3526c832175f/src/plugins/code-to-image/index.ts#L13)

A function to render a "code" node to image data, such as PNG and SVG.
Images other than PNG, JPEG, GIF and BMP are converted with `toPng` of `image` option, like images in the document.
Return `null` to leave the node to other plugins, for example when its language is not the target.

#### Parameters

##### node

`Code`

#### Returns

`ImageSource` \| `Promise`\<ImageSource \| null \| undefined\> \| `null` \| `undefined`
