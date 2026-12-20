[**API**](../../../API.md)

***

# Interface: CodeToImagePluginOptions

Defined in: [src/plugins/code-to-image/index.ts:7](https://github.com/inokawa/remark-docx/blob/4dab08620c01103d22a08f93b03b4b59dedc8d7b/src/plugins/code-to-image/index.ts#L7)

## Properties

### render

> **render**: (`node`) => `ImageSource` \| `Promise`\<ImageSource \| null \| undefined\> \| `null` \| `undefined`

Defined in: [src/plugins/code-to-image/index.ts:13](https://github.com/inokawa/remark-docx/blob/4dab08620c01103d22a08f93b03b4b59dedc8d7b/src/plugins/code-to-image/index.ts#L13)

A function to render a "code" node to image data, such as PNG and SVG.
Images other than PNG, JPEG, GIF and BMP are converted with `toPng` of `image` option, like images in the document.
Return `null` to leave the node to other plugins, for example when its language is not the target.

#### Parameters

##### node

`Code`

#### Returns

`ImageSource` \| `Promise`\<ImageSource \| null \| undefined\> \| `null` \| `undefined`
