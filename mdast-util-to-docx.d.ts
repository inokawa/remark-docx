import { Paragraph, TextRun, LevelFormat, ILevelsOptions, IPropertiesOptions, DocumentProtectionType, UniversalMeasure, IParagraphOptions, FileChild, ParagraphChild, IRunOptions } from 'docx';
import { VFile } from 'vfile';
import { ToPngFn } from './shared.js';
import { GetDefinition } from 'mdast-util-definitions';
import type * as mdast from "mdast";
export declare const CODE_STYLE_ID = "HTMLPreformatted";
type DocxContent = FileChild | ParagraphChild;
type KnownNodeType = mdast.RootContent["type"];
type MdastNode<T extends KnownNodeType> = Extract<mdast.RootContent, {
    type: T;
}>;
type DocxImageData = Readonly<{
    data: ArrayBuffer;
    width: number;
    height: number;
} & ({
    type: Exclude<SupportedImageType, "svg">;
} | {
    type: Extract<SupportedImageType, "svg">;
    fallback: ArrayBuffer;
})>;
type StyleContext = Readonly<{
    bold?: boolean;
    italic?: boolean;
    strike?: boolean;
    inlineCode?: boolean;
    link?: boolean;
}>;
type ListMarker = Readonly<{
    format: Readonly<ListFormat>;
    hanging: number;
    font?: string;
    suffix?: ILevelsOptions["suffix"];
}>;
type ListContext = Readonly<{
    meta: Readonly<{
        type: "bullet";
    } | {
        type: "ordered";
        reference: string;
    }>;
    outerQuote: number;
    numbers: readonly number[];
    checked: boolean | null;
    continuation?: boolean;
    tight?: boolean;
    end?: boolean;
}>;
type FootnoteContext = Readonly<{
    type: FootnotesType;
    number: (identifier: string) => number | undefined;
    add: (identifier: string) => number[];
}>;
type ThematicBreakType = "page" | "line";
type FootnotesType = "footnote" | "endnote";
type DirectionType = "ltr" | "rtl" | "vertical";
type WarnFn = (reason: string, node?: mdast.Nodes) => void;
type Context = Readonly<{
    render: (node: readonly mdast.RootContent[], ctx?: Context) => DocxContent[];
    width: number;
    height: number;
    style: StyleContext;
    quote: number;
    list?: ListContext;
    inFootnote?: boolean;
    inCover?: boolean;
    thematicBreak: ThematicBreakType;
    direction?: DirectionType;
    definition: GetDefinition;
    images: ReadonlyMap<string, DocxImageData>;
    footnote: FootnoteContext;
    orderedId: (numbers: readonly number[], id?: string) => string;
    orderedMarkers: readonly ListMarker[];
    bookmarks: ReadonlyMap<mdast.Heading | string, string>;
    inlineHtml: ReadonlyMap<mdast.Html, readonly mdast.RootContent[]>;
    warn: WarnFn;
}>;
type NodeBuilder<T extends KnownNodeType> = (node: MdastNode<T>, ctx: Context) => DocxContent | DocxContent[] | null;
type NodeBuilders = {
    [K in KnownNodeType]?: NodeBuilder<K>;
};
export type RemarkDocxPlugin = (ctx: Readonly<{
    root: mdast.Root;
    file: VFile;
    warn: WarnFn;
    images: Map<string, DocxImageData>;
    readImage: (data: ArrayBuffer | Uint8Array, name: string) => Promise<DocxImageData | undefined>;
}>) => Promise<NodeBuilders & {
    $document?: (options: IPropertiesOptions) => IPropertiesOptions;
}>;
type LoadFn = (url: string, file: VFile) => Promise<ArrayBuffer | Uint8Array>;
export interface ImageOptions {
    /**
     * A function to resolve image data from url. `file` is the processed file, which can be used to resolve relative urls.
     * @default {@link loadWithFetch}
     */
    load?: LoadFn;
    /**
     * A function to convert images to PNG. Required to embed images other than PNG, JPEG, GIF and BMP, such as SVG and WebP.
     * SVG is embedded with the PNG as fallback, because Word requires it. Others are embedded as PNG.
     * On browser, you can use {@link browserToPng}.
     */
    toPng?: ToPngFn;
}
interface TocOptions {
    /**
     * Title of the table of contents.
     */
    title?: string;
    /**
     * Max depth of headings listed in the table of contents.
     * @default 3
     */
    depth?: 1 | 2 | 3 | 4 | 5 | 6;
}
type ListFormat = {
    format: keyof typeof LevelFormat;
    text: string;
};
/**
 * A number in twip (1 twip == 1/1440 inch), or a string with a unit such as `"25mm"`, `"2.5cm"`, `"1in"` and `"10pt"`.
 */
type Length = number | UniversalMeasure;
/**
 * Converts a length with a unit to twip (1 twip == 1/1440 inch), which `spacing` in `styles` option is in.
 */
export declare const toTwip: (value: Length) => number;
export interface DocxOptions extends Pick<IPropertiesOptions, "title" | "subject" | "creator" | "keywords" | "description" | "styles" | "background"> {
    /**
     * Page size defined in twip (1 twip == 1/1440 inch) or with a unit.
     * @default A4 ({@link sectionPageSizeDefaults})
     */
    size?: {
        width?: Length;
        height?: Length;
    };
    /**
     * Page margin defined in twip (1 twip == 1/1440 inch) or with a unit.
     * @default {@link sectionMarginDefaults}
     */
    margin?: {
        /**
         * Top margin.
         * @default 1440
         */
        top?: Length;
        /**
         * Left margin.
         * @default 1440
         */
        left?: Length;
        /**
         * Bottom margin.
         * @default 1440
         */
        bottom?: Length;
        /**
         * Right margin.
         * @default 1440
         */
        right?: Length;
        /**
         * Distance from the top edge to the header.
         * @default 708
         */
        header?: Length;
        /**
         * Distance from the bottom edge to the footer.
         * @default 708
         */
        footer?: Length;
        /**
         * Binding space added to the left margin.
         * @default 0
         */
        gutter?: Length;
    };
    /**
     * Page orientation.
     * @default "portrait"
     */
    orientation?: "portrait" | "landscape";
    /**
     * Direction of texts.
     * @default "ltr"
     */
    direction?: DirectionType;
    /**
     * An option to override the text format of ordered list for each level.
     * See https://docx.js.org/#/usage/numbering?id=level-options for more details.
     * @default `1.`, `a.` and `i.` in turn
     */
    orderedListFormat?: ListFormat[];
    /**
     * An option to select how thematicBreak works.
     *
     * - "page": Page Break
     * - "line": Horizontal line
     * @default "page"
     */
    thematicBreak?: ThematicBreakType;
    /**
     * An option to select how footnotes work.
     *
     * - "footnote": Footnotes of Word, at the bottom of the page
     * - "endnote": Endnotes of Word, at the end of the document
     * @default "footnote"
     */
    footnotes?: FootnotesType;
    /**
     * Treat the contents before the first thematicBreak as a cover page.
     * The next page starts after it as page 1, with the table of contents if `toc` is set. `pageNumbers` and `lineNumbers` are not applied to it.
     * Its h1 is in the Title style of Word, which is not listed in the table of contents.
     */
    cover?: boolean;
    /**
     * Insert a table of contents generated from headings at the beginning of the document, or after the cover page.
     * Its page numbers are written with `estimatePageNumbersWith({ guess: true })` of `docx/layout`. See https://docx.js.org/#/usage/table-of-contents for details.
     */
    toc?: boolean | TocOptions;
    /**
     * Show the current page number in a centered footer.
     */
    pageNumbers?: boolean;
    /**
     * Show line numbers in the margin, continuously through the document.
     */
    lineNumbers?: boolean;
    /**
     * Limit what people can change in Word.
     * See https://docx.js.org/#/usage/document-protection for details.
     */
    protection?: {
        type: (typeof DocumentProtectionType)["READ_ONLY" | "COMMENTS" | "TRACKED_CHANGES"];
        password?: string;
    };
    /**
     * Embed images of `image` / `imageReference` nodes and of html. `png`, `jpg`, `gif`, `bmp` and `svg` are supported.
     * Images are not embedded if not set.
     */
    image?: boolean | ImageOptions;
    /**
     * Plugins to customize how mdast nodes are compiled.
     */
    plugins?: RemarkDocxPlugin[];
}
export declare const docxParagraph: ({ children, style, bidirectional, ...options }: Omit<IParagraphOptions, "text" | "heading" | "indent" | "numbering">, ctx: Context) => Paragraph;
export declare const LINE_ENDING: RegExp;
export declare const docxTextRuns: (value: string, { verbatim, ...options }: Omit<IRunOptions, "text" | "children" | "break"> & {
    verbatim?: boolean;
}) => TextRun[];
declare const supportedTypes: readonly ["png", "jpg", "gif", "bmp", "svg"];
type SupportedImageType = (typeof supportedTypes)[number];
export declare const mdastToDocx: (node: mdast.Root, { plugins, image, title, subject, creator, keywords, description, styles, size, margin, orientation, direction, background, thematicBreak, footnotes, cover, toc, pageNumbers, lineNumbers, protection, orderedListFormat, }: DocxOptions | undefined, file: VFile) => Promise<Uint8Array>;
export {};
