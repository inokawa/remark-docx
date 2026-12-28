import {
  Packer,
  Document,
  Paragraph,
  Table,
  TableRow,
  TableCell,
  TextRun,
  SoftHyphen,
  Tab,
  Footer,
  PageNumber,
  ExternalHyperlink,
  InternalHyperlink,
  Bookmark,
  HeadingLevel,
  LevelFormat,
  LevelSuffix,
  LineNumberRestartFormat,
  AlignmentType,
  type ILevelsOptions,
  FootnoteReferenceRun,
  EndnoteReferenceRun,
  NumberFormat,
  type IPropertiesOptions,
  type DocumentProtectionType,
  sectionPageSizeDefaults,
  sectionMarginDefaults,
  universalMeasureToTwips,
  type UniversalMeasure,
  type IParagraphOptions,
  PageBreak,
  CheckBox,
  type ISectionPropertiesOptions,
  type ISectionOptions,
  type IStylesOptions,
  type ICharacterStyleOptions,
  type IParagraphStyleOptions,
  type ITableStyleOptions,
  ImageRun,
  type FileChild,
  type ParagraphChild,
  type IRunOptions,
  SimpleField,
  Math as DocxMath,
  TableOfContents,
  UnderlineType,
  LineRuleType,
} from "docx";
import { latexToMath, MathParagraph } from "docx/math";
import { htmlToContent, htmlToRuns } from "docx/html";
import type * as mdast from "mdast";
import type { VFile } from "vfile";
import type { ToPngFn } from "./shared.js";
import { imageSize } from "image-size";
import { definitions, type GetDefinition } from "mdast-util-definitions";
import { visit } from "unist-util-visit";
import { visitParents } from "unist-util-visit-parents";
import GithubSlugger from "github-slugger";
import { toString } from "mdast-util-to-string";

const BULLET_LIST_REF = "bullet";
const ORDERED_LIST_REF = "ordered";
const TASK_LIST_REF = "task";

// https://learn.microsoft.com/en-us/openspecs/office_standards/ms-oi29500/716e4d7c-3b23-4210-9617-2b8324486a3b
const DEFAULT_PARAGRAPH_STYLE_ID = "Normal";
const DEFAULT_CHARACTER_STYLE_ID = "DefaultParagraphFont";
const DEFAULT_TABLE_STYLE_ID = "TableNormal";
const HYPERLINK_STYLE_ID = "Hyperlink";
const TOC_HEADING_STYLE_ID = "TOCHeading";
const TOC_HEADING_STYLE_NAME = "TOC Heading";
const QUOTE_STYLE_ID = "Quote";
const QUOTE_STYLE_NAME = "Quote";
const LIST_PARAGRAPH_STYLE_ID = "ListParagraph";
const FOOTNOTE_TEXT_STYLE_ID = "FootnoteText";
const FOOTNOTE_REFERENCE_STYLE_ID = "FootnoteReference";
const ENDNOTE_TEXT_STYLE_ID = "EndnoteText";
const ENDNOTE_REFERENCE_STYLE_ID = "EndnoteReference";
const FOOTER_STYLE_ID = "Footer";
const FOOTER_STYLE_NAME = "footer";
export const CODE_STYLE_ID = "HTMLPreformatted";
const CODE_STYLE_NAME = "HTML Preformatted";
const INLINE_CODE_STYLE_ID = "HTMLCode";
const INLINE_CODE_STYLE_NAME = "HTML Code";
const TABLE_STYLE_ID = "TableGrid";
const TABLE_STYLE_NAME = "Table Grid";

/** Left and right margins of cells in the default table style of docx.js */
const TABLE_CELL_MARGIN = 108;
/**
 * Word can't open documents with more columns in a table
 * https://learn.microsoft.com/en-us/openspecs/office_standards/ms-oi29500/cc8ad504-f84b-4d8b-ac1d-808e6f7b2a31
 */
const TABLE_COLUMNS = 63;
/** Word has 9 levels of lists */
const LIST_LEVELS = 9;
const LIST_INDENT = 720;
const LIST_HANGING = 360;
const QUOTE_INDENT = 720;

type DocxContent = FileChild | ParagraphChild;

type KnownNodeType = mdast.RootContent["type"];

type MdastNode<T extends KnownNodeType> = Extract<
  mdast.RootContent,
  { type: T }
>;

type DocxImageData = Readonly<
  {
    data: ArrayBuffer;
    width: number;
    height: number;
  } & (
    | { type: Exclude<SupportedImageType, "svg"> }
    | {
        type: Extract<SupportedImageType, "svg">;
        fallback: ArrayBuffer;
      }
  )
>;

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
  meta: Readonly<{ type: "bullet" } | { type: "ordered"; reference: string }>;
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

type NodeBuilder<T extends KnownNodeType> = (
  node: MdastNode<T>,
  ctx: Context,
) => DocxContent | DocxContent[] | null;

type NodeBuilders = {
  [K in KnownNodeType]?: NodeBuilder<K>;
};

export type RemarkDocxPlugin = (
  ctx: Readonly<{
    root: mdast.Root;
    file: VFile;
    warn: WarnFn;
    images: Map<string, DocxImageData>;
    readImage: (
      data: ArrayBuffer | Uint8Array,
      name: string,
    ) => Promise<DocxImageData | undefined>;
  }>,
) => Promise<
  NodeBuilders & {
    $document?: (options: IPropertiesOptions) => IPropertiesOptions;
  }
>;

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

const toTwip = (value: Length): number => {
  // Word requires integers
  return typeof value === "number"
    ? value
    : Math.round(universalMeasureToTwips(value));
};

export interface DocxOptions extends Pick<
  IPropertiesOptions,
  | "title"
  | "subject"
  | "creator"
  | "keywords"
  | "description"
  | "styles"
  | "background"
> {
  /**
   * Page size defined in twip (1 twip == 1/1440 inch) or with a unit.
   * @default A4 ({@link sectionPageSizeDefaults})
   */
  size?: { width?: Length; height?: Length };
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
   * Spacing after Paragraphs in twip (1 twip == 1/1440 inch) or with a unit.
   * @default 160
   */
  spacing?: Length;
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
    type: (typeof DocumentProtectionType)[
      "READ_ONLY" | "COMMENTS" | "TRACKED_CHANGES"];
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

/** Indents of texts in blockquotes and lists */
const textIndent = (
  quote: number,
  list: ListContext | undefined,
): { left: number; right: number } => {
  return {
    left: QUOTE_INDENT * quote + LIST_INDENT * (list?.numbers.length ?? 0),
    right: quote ? QUOTE_INDENT : 0,
  };
};

const maxImageSize = (ctx: Context): { width: number; height: number } => {
  const { left, right } = textIndent(ctx.quote, ctx.list);
  const indentedWidth = ctx.width - left - right;
  // Indents can leave no room, so fit in the column
  const room = indentedWidth > 0 ? indentedWidth : ctx.width;
  // twip to px
  const width = (room / 1440) * 96;
  const height = (ctx.height / 1440) * 96;
  return ctx.direction === "vertical"
    ? { width: height, height: width }
    : { width, height };
};

const imageTransformation = (
  image: DocxImageData,
  ctx: Context,
): { width: number; height: number } => {
  const max = maxImageSize(ctx);
  const scale = Math.min(1, max.width / image.width, max.height / image.height);
  return { width: image.width * scale, height: image.height * scale };
};

const numberingLevels = (
  markerOf: (level: number) => ListMarker,
): ILevelsOptions[] => {
  return Array.from({ length: LIST_LEVELS }, (_, i) => {
    const { format, hanging, font, suffix } = markerOf(i);
    return {
      level: i,
      format: LevelFormat[format.format],
      text: format.text,
      suffix,
      alignment:
        hanging === LIST_HANGING ? AlignmentType.LEFT : AlignmentType.RIGHT,
      style: {
        run: font ? { font } : undefined,
        paragraph: {
          indent: { left: LIST_INDENT * (i + 1), hanging },
        },
      },
    };
  });
};

export const docxParagraph = (
  {
    children = [],
    style,
    bidirectional = true,
    ...options
  }: Omit<IParagraphOptions, "text" | "heading" | "indent" | "numbering">,
  ctx: Context,
): Paragraph => {
  const { quote, list, direction, inFootnote } = ctx;
  const { left, right } = textIndent(quote, list);
  // Footnotes and paragraphs with their own style keep it in blockquotes, so indent them directly instead of the Quote style
  const quoteStyle = quote > 0 && !style && !inFootnote;
  let indent: IParagraphOptions["indent"];
  let numbering: IParagraphOptions["numbering"];
  if (list && !list.continuation) {
    const { numbers, meta, checked } = list;
    // Levels deeper than the ones of Word have the marker of the deepest one, at their own indent
    const level = Math.min(numbers.length, LIST_LEVELS) - 1;
    if (quote || numbers.length > LIST_LEVELS) {
      indent = {
        left,
        hanging:
          (meta.type === "ordered"
            ? ctx.orderedMarkers[level]!.hanging
            : LIST_HANGING) +
          // Blockquotes in the item indent only its text, so keep the marker in line with the other items
          QUOTE_INDENT * (quote - list.outerQuote),
      };
    }
    numbering = {
      reference:
        meta.type === "ordered"
          ? meta.reference
          : checked != null
            ? TASK_LIST_REF
            : BULLET_LIST_REF,
      level,
    };
    if (checked !== null) {
      // Has the glyphs of both states, so the size doesn't change when checked
      const font = "Segoe UI Symbol";
      children = [
        new CheckBox({
          checked,
          checkedState: { value: "2611", font },
          uncheckedState: { value: "2610", font },
        }),
        new TextRun({
          children: [meta.type === "ordered" ? " " : new Tab()],
          rightToLeft: direction === "rtl" || undefined,
        }),
        ...children,
      ];
    }
  } else if (list || quote > (quoteStyle ? 1 : 0)) {
    // The Quote style indents the outermost blockquote
    indent = { left };
  }
  if (quote && !quoteStyle) {
    indent = { ...indent, right };
  }
  if (direction === "rtl" && !bidirectional && indent) {
    // Left and right are of the text direction, but lists and blockquotes around it are indented from the right
    indent = { left: indent.right, right: indent.left };
  }

  return new Paragraph({
    // Blocks with their own style stay apart
    contextualSpacing: list && !style ? !!list.tight && !list.end : undefined,
    ...options,
    children,
    style: quoteStyle
      ? QUOTE_STYLE_ID
      : (style ??
        (inFootnote
          ? ctx.footnote.type === "endnote"
            ? ENDNOTE_TEXT_STYLE_ID
            : FOOTNOTE_TEXT_STYLE_ID
          : list?.continuation
            ? LIST_PARAGRAPH_STYLE_ID
            : undefined)),
    indent,
    numbering,
    bidirectional: direction === "rtl" ? bidirectional : undefined,
  });
};

// https://spec.commonmark.org/0.31.2/#line-ending
export const LINE_ENDING = /\r\n?|\n/g;

export const docxTextRuns = (
  value: string,
  {
    verbatim,
    ...options
  }: Omit<IRunOptions, "text" | "children" | "break"> & { verbatim?: boolean },
): TextRun[] => {
  // Characters Word can't show as text are written as its elements or left out, but code keeps soft hyphens as they are
  const texts = value.split(verbatim ? /(\t)|\v/ : /([\t\u00ad])|\v/);
  // Splitting at the ends gives empty texts, which aren't in the value
  return texts
    .filter((text) => text || texts.length === 1)
    .map(
      (text) =>
        new TextRun({
          ...options,
          text,
          children:
            text === "\t"
              ? [new Tab()]
              : text === "\u00ad"
                ? // Word shows the character itself as a hyphen in the middle of lines
                  [new SoftHyphen()]
                : undefined,
        }),
    );
};

const docxVerbatimRuns = (value: string): TextRun[] => {
  return docxTextRuns(value, {
    // The value is source code, not natural language to check spelling
    noProof: true,
    verbatim: true,
  });
};

const docxMath = (
  node: Extract<mdast.RootContent, { type: "math" | "inlineMath" }>,
  ctx: Context,
): DocxMath | null => {
  try {
    return new DocxMath({ children: latexToMath(node.value) });
  } catch (e) {
    ctx.warn(
      `Failed to convert LaTeX to a Word equation, falling back to text.\n` +
        (e instanceof Error ? e.message : String(e)),
      node,
    );
    return null;
  }
};

const noop = () => {
  return null;
};

const buildParagraph: NodeBuilder<"paragraph"> = ({ children }, ctx) => {
  return docxParagraph(
    { children: ctx.render(children) as ParagraphChild[] },
    ctx,
  );
};

const buildHeading: NodeBuilder<"heading"> = (node, ctx) => {
  const id = ctx.bookmarks.get(node);
  const children = ctx.render(node.children) as ParagraphChild[];
  return docxParagraph(
    {
      style:
        ctx.inCover && node.depth === 1
          ? HeadingLevel.TITLE
          : HeadingLevel[`HEADING_${node.depth}`],
      children: id ? [new Bookmark({ id, children })] : children,
    },
    ctx,
  );
};

const buildThematicBreak: NodeBuilder<"thematicBreak"> = (node, ctx) => {
  if (ctx.thematicBreak === "line") {
    return docxParagraph({ thematicBreak: true }, ctx);
  }
  if (ctx.inFootnote) {
    ctx.warn("Page breaks can't be in footnotes, leaving it out.", node);
    return [];
  }
  return docxParagraph({ children: [new PageBreak()] }, ctx);
};

const buildMarkerLine = (ctx: Context): Paragraph => {
  // Not apart from its content
  return docxParagraph({ spacing: { after: 0 } }, ctx);
};

const renderContainer = (
  children: (mdast.Blockquote | mdast.ListItem)["children"],
  ctx: Context,
): DocxContent[] => {
  // Only the first content of list items has the numbering
  const restCtx: Context = {
    ...ctx,
    list: ctx.list && { ...ctx.list, continuation: true },
  };
  const results: DocxContent[] = [];
  for (const [i, child] of children.entries()) {
    // Nested lists have their own numbering and code can have a background, so put an empty paragraph for the marker before them
    const needsMarkerLine =
      !results.length &&
      ctx.list &&
      !ctx.list.continuation &&
      (child.type === "list" || child.type === "code");
    let childCtx = results.length || needsMarkerLine ? restCtx : ctx;
    if (childCtx.list && i < children.length - 1) {
      childCtx = {
        ...childCtx,
        list: {
          ...childCtx.list,
          // Only nested lists are next to the text before them in tight items
          end: child.type !== "paragraph" || children[i + 1]!.type !== "list",
        },
      };
    }
    const contents = ctx.render([child], childCtx);
    // Plugins can leave code out
    if (needsMarkerLine && contents.length) {
      results.push(buildMarkerLine(ctx));
    }
    results.push(...contents);
  }
  return results;
};

const buildBlockquote: NodeBuilder<"blockquote"> = ({ children }, ctx) => {
  return renderContainer(children, {
    ...ctx,
    quote: ctx.quote + 1,
    // Tight lists affect only paragraphs directly in their items
    list: ctx.list && { ...ctx.list, tight: false },
  });
};

const buildList: NodeBuilder<"list"> = (
  { children, ordered, start, spread },
  ctx,
) => {
  const parentNumbers = ctx.list?.numbers ?? [];
  const parentMeta = ctx.list?.meta;
  // https://spec.commonmark.org/0.31.2/#loose
  const tight = !spread && !children.some((c) => c.spread);
  // Deeper lists than the levels of Word are numbered apart, as they share the deepest level
  let reference =
    parentMeta?.type === "ordered" && parentNumbers.length < LIST_LEVELS
      ? parentMeta.reference
      : undefined;

  const end = !ctx.list?.tight || !!ctx.list.end;

  return children.flatMap((child, i) => {
    const numbers = [...parentNumbers, ordered ? (start ?? 1) + i : 1];
    let meta: ListContext["meta"] = { type: "bullet" };
    if (ordered) {
      reference = ctx.orderedId(numbers.slice(-LIST_LEVELS), reference);
      meta = { type: "ordered", reference };
    }
    return ctx.render([child], {
      ...ctx,
      list: {
        meta,
        tight,
        outerQuote: ctx.quote,
        numbers,
        checked: child.checked ?? null,
        end:
          i < children.length - 1
            ? children[i + 1]!.children[0]?.type === "blockquote"
            : end,
      },
    });
  });
};

const buildListItem: NodeBuilder<"listItem"> = ({ children }, ctx) => {
  const results = renderContainer(children, ctx);
  // Only paragraphs can have numbering in Word
  if (ctx.list && !(results.at(0) instanceof Paragraph)) {
    results.unshift(
      results.length ? buildMarkerLine(ctx) : docxParagraph({}, ctx),
    );
  }
  return results;
};

const buildTable: NodeBuilder<"table"> = (node, ctx) => {
  const { children, align } = node;
  const headerLength = children[0]!.children.length;
  if (headerLength > TABLE_COLUMNS) {
    ctx.warn(
      `Word supports up to ${TABLE_COLUMNS} columns in a table. The rest are omitted.`,
      node,
    );
  }
  const columnLength = Math.min(headerLength, TABLE_COLUMNS);
  const { left, right } = textIndent(ctx.quote, ctx.list);
  const indentedWidth = (ctx.width - left - right) / columnLength;
  // Indents can leave no room inside the cell margins, so fit in the column without indents
  const indented = indentedWidth > TABLE_CELL_MARGIN * 2;
  const columnWidth = indented ? indentedWidth : ctx.width / columnLength;
  const cellWidth = columnWidth - TABLE_CELL_MARGIN * 2;
  const cellCtx: Context = {
    ...ctx,
    // Many columns can leave no room inside the cell margins
    width: cellWidth > 0 ? cellWidth : columnWidth,
    quote: 0,
    list: undefined,
  };

  return new Table({
    style: TABLE_STYLE_ID,
    // The default of Word, but the first column has no meaning in Markdown
    // https://learn.microsoft.com/en-us/openspecs/office_standards/ms-oi29500/90f075ce-b16d-422a-b1b0-39c9777a594e
    tableLook: { firstRow: true, noVBand: true },
    // Word writes 0 for the auto width, where docx.js writes 100
    width: { size: 0, type: "auto" },
    indent: indented && left ? { size: left, type: "dxa" } : undefined,
    columnWidths: Array.from({ length: columnLength }, () => columnWidth),
    rows: children.map(
      (row, rowIndex) =>
        new TableRow({
          tableHeader: rowIndex === 0 || undefined,
          // Rows can be shorter or longer than the header row https://github.github.com/gfm/#example-204
          children: Array.from({ length: columnLength }, (_, i) => {
            const cell = row.children[i];
            return new TableCell({
              width: { size: columnWidth, type: "dxa" },
              children: [
                docxParagraph(
                  {
                    alignment: align?.[i] ?? undefined,
                    children: (cell
                      ? ctx.render([cell], cellCtx)
                      : []) as ParagraphChild[],
                  },
                  cellCtx,
                ),
              ],
            });
          }),
        }),
    ),
    visuallyRightToLeft: ctx.direction === "rtl" || undefined,
  });
};

const buildTableCell: NodeBuilder<"tableCell"> = ({ children }, ctx) => {
  return ctx.render(children);
};

const separateTables = <T extends DocxContent>(
  contents: readonly T[],
  ctx: Context,
): (T | Paragraph)[] =>
  contents.flatMap((c, i): (T | Paragraph)[] =>
    // https://learn.microsoft.com/en-us/openspecs/office_standards/ms-oi29500/232ad787-a044-4a52-851d-b4544c285aab
    c instanceof Table && contents[i - 1] instanceof Table
      ? [docxParagraph({}, ctx), c]
      : [c],
  );

const PHRASING_PARENTS = new Set<mdast.Nodes["type"]>([
  "paragraph",
  "heading",
  "tableCell",
  "emphasis",
  "strong",
  "delete",
  "link",
  "linkReference",
]);

/** Nodes that are only in phrasing content, unlike html */
const PHRASING_ONLY = new Set<string>([
  "text",
  "emphasis",
  "strong",
  "delete",
  "inlineCode",
  "break",
  "link",
  "linkReference",
  "image",
  "imageReference",
  "footnoteReference",
  "inlineMath",
]);

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/**
 * Start and end tags, except void elements which have no end tag
 * https://html.spec.whatwg.org/multipage/syntax.html#void-elements
 */
const HTML_TAG =
  /<(\/?)(?!(?:area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)[\s/>])([a-z][^\s/>]*)/gi;

/** Elements that only format texts or link them, which can be divided */
const HTML_FORMATTING_TAG =
  /^(a|abbr|b|bd[io]|big|cite|code|del|dfn|em|font|i|ins|kbd|mark|s|samp|small|span|strike|strong|su[bp]|tt|u|var)$/;

/** Stands for markdown next to HTML, because docx.js trims whitespaces and line breaks at the edges */
const HTML_NEIGHBOR: mdast.Html = {
  type: "html",
  value: "<math><mi>x</mi></math>",
};

const missingTargetMessage = (url: string): string =>
  `No heading for link to ${url} is found, falling back to text.`;

const linkToHtml = (
  node: mdast.Link | mdast.LinkReference,
  ctx: Context,
): string => {
  const link = node.type === "link" ? node : ctx.definition(node.identifier);
  let href = link?.url;
  if (href?.startsWith("#")) {
    const anchor = ctx.bookmarks.get(href);
    if (!anchor) {
      ctx.warn(missingTargetMessage(href), node);
    }
    href = anchor && (anchor === "_top" ? "#" : `#${anchor}`);
  }
  // Hyperlinks can't be nested
  return href && !ctx.style.link
    ? `<a href="${escapeHtml(href)}" title="${escapeHtml(link?.title ?? "")}">${toHtml(node.children, { ...ctx, style: { ...ctx.style, link: true } })}</a>`
    : toHtml(node.children, ctx);
};

const imageToHtml = (
  node: mdast.Image | mdast.ImageReference,
  ctx: Context,
): string => {
  const def = node.type === "image" ? node : ctx.definition(node.identifier);
  if (!def) {
    return "";
  }
  const alt = escapeHtml(node.alt ?? "");
  const image = ctx.images.get(def.url);
  if (!image) {
    return alt;
  }
  const { width, height } = imageTransformation(image, ctx);
  return `<img src="${escapeHtml(def.url)}" width="${width}" height="${height}" alt="${alt}" title="${escapeHtml(def.title ?? "")}">`;
};

/** Nodes that can be in HTML */
const htmlSerializers: {
  [K in mdast.RootContent["type"]]?: (
    node: Extract<mdast.RootContent, { type: K }>,
    ctx: Context,
  ) => string;
} = {
  html: ({ value }, { style }) =>
    // Hyperlinks can't be nested
    style.link ? value.replace(/^<(\/?)a(?=[\s/>])/i, "<$1span") : value,
  text: ({ value }) => escapeHtml(value),
  break: () => "<br>",
  strong: ({ children }, ctx) => `<b>${toHtml(children, ctx)}</b>`,
  emphasis: ({ children }, ctx) => `<i>${toHtml(children, ctx)}</i>`,
  delete: ({ children }, ctx) => `<s>${toHtml(children, ctx)}</s>`,
  inlineCode: ({ value }) =>
    `<span class="${INLINE_CODE_STYLE_ID}">${escapeHtml(value)}</span>`,
  link: linkToHtml,
  linkReference: linkToHtml,
  image: imageToHtml,
  imageReference: imageToHtml,
  inlineMath: (node, ctx) =>
    // docx.js reads LaTeX in MathML annotation like KaTeX's output
    docxMath(node, ctx)
      ? `<math><annotation encoding="application/x-tex">${escapeHtml(node.value)}</annotation></math>`
      : escapeHtml(node.value),
};

const isHtmlPhrasing = (node: mdast.RootContent): boolean =>
  node.type in htmlSerializers &&
  (!("children" in node) || node.children.every(isHtmlPhrasing));

const toHtml = (nodes: readonly mdast.RootContent[], ctx: Context): string =>
  nodes.map((n) => htmlSerializers[n.type]!(n as never, ctx)).join("");

const buildHtml: NodeBuilder<"html"> = (node, ctx) => {
  const element = ctx.inlineHtml.get(node);
  // Apply the context of markdown to HTML
  const { style, direction } = ctx;
  let value = element ? toHtml(element, ctx) : node.value;
  if (style.bold) value = `<b>${value}</b>`;
  if (style.italic) value = `<i>${value}</i>`;
  if (style.strike) value = `<s>${value}</s>`;
  if (style.link) value = `<span>${value}</span>`;
  if (direction === "rtl") value = `<div dir="rtl">${value}</div>`;

  // Paragraphs from docx.js can't be indented or numbered afterwards, so wrap runs with a paragraph instead.
  const paragraph = !element && (!!ctx.quote || !!ctx.list);
  const styleMap: Record<string, string> = {
    [`.${INLINE_CODE_STYLE_ID}`]: INLINE_CODE_STYLE_ID,
    table: TABLE_STYLE_ID,
  };
  if (style.link) {
    styleMap["span"] = HYPERLINK_STYLE_ID;
  }
  if (ctx.inCover) {
    styleMap["h1"] = HeadingLevel.TITLE;
  }
  if (ctx.inFootnote) {
    styleMap[
      "p, div, li, dt, dd, th, td, details, summary, figcaption, section, article, address, blockquote, pre"
    ] =
      ctx.footnote.type === "endnote"
        ? ENDNOTE_TEXT_STYLE_ID
        : FOOTNOTE_TEXT_STYLE_ID;
  }
  const results = (element || paragraph ? htmlToRuns : htmlToContent)(value, {
    styleMap,
    onWarning: ({ message }) => {
      ctx.warn(
        `Failed to convert some HTML to Word as is, leaving it out or changing it.\n` +
          message,
        node,
      );
    },
    images: (source) => ctx.images.get(source),
    maxImageWidth: maxImageSize(ctx).width,
  }).slice(
    element?.[0] === HTML_NEIGHBOR ? 1 : 0,
    element?.at(-1) === HTML_NEIGHBOR ? -1 : undefined,
  );
  return paragraph && results.length
    ? docxParagraph({ children: results as readonly ParagraphChild[] }, ctx)
    : results;
};

const buildCode: NodeBuilder<"code"> = (node, ctx) => {
  ctx.warn(
    `code node is not supported without plugins, falling back to text.`,
    node,
  );
  return docxParagraph(
    {
      // Footnotes keep their text style
      style: ctx.inFootnote ? undefined : CODE_STYLE_ID,
      children: docxVerbatimRuns(node.value),
      // Code is written from left to right in any language
      bidirectional: false,
    },
    ctx,
  );
};

const buildMath: NodeBuilder<"math"> = (node, ctx) => {
  const math = docxMath(node, ctx);
  return docxParagraph(
    {
      children: math
        ? [new MathParagraph({ children: [math] })]
        : docxVerbatimRuns(node.value),
    },
    ctx,
  );
};

const buildFootnote = (
  { children }: mdast.FootnoteDefinition,
  ctx: Context,
): (Paragraph | Table)[] => {
  const noteCtx: Context = {
    ...ctx,
    inFootnote: true,
  };
  const contents = separateTables(
    ctx
      .render(children, noteCtx)
      .filter((c) => c instanceof Paragraph || c instanceof Table),
    noteCtx,
  );
  // Footnotes must start with a paragraph for the number, and end with a paragraph
  const first = contents.at(0);
  // Other blocks would take the number as their own, as items of lists do
  if (first instanceof Paragraph && children[0]?.type === "paragraph") {
    // Word writes a space after the number when it inserts a footnote
    first.addRunToFront(
      new TextRun({
        text: " ",
        rightToLeft: ctx.direction === "rtl" || undefined,
      }),
    );
  } else {
    contents.unshift(docxParagraph({}, noteCtx));
  }
  if (!(contents.at(-1) instanceof Paragraph)) {
    contents.push(docxParagraph({}, noteCtx));
  }
  return contents;
};

const buildText: NodeBuilder<"text"> = ({ value }, { style, direction }) => {
  // Soft line breaks are spaces
  return docxTextRuns(value.replace(LINE_ENDING, " "), {
    bold: style.bold,
    italics: style.italic,
    strike: style.strike,
    // Runs can't have two styles, and only the style tells that it is code
    style: style.inlineCode
      ? INLINE_CODE_STYLE_ID
      : style.link
        ? HYPERLINK_STYLE_ID
        : undefined,
    rightToLeft: direction === "rtl" || undefined,
    verbatim: style.inlineCode,
  });
};

const buildEmphasis: NodeBuilder<"emphasis"> = ({ children }, ctx) => {
  return ctx.render(children, {
    ...ctx,
    style: { ...ctx.style, italic: true },
  });
};

const buildStrong: NodeBuilder<"strong"> = ({ children }, ctx) => {
  return ctx.render(children, {
    ...ctx,
    style: { ...ctx.style, bold: true },
  });
};

const buildDelete: NodeBuilder<"delete"> = ({ children }, ctx) => {
  return ctx.render(children, {
    ...ctx,
    style: { ...ctx.style, strike: true },
  });
};

const buildInlineCode: NodeBuilder<"inlineCode"> = ({ value }, ctx) => {
  return buildText(
    { type: "text", value },
    { ...ctx, style: { ...ctx.style, inlineCode: true } },
  );
};

const buildBreak: NodeBuilder<"break"> = () => {
  return new TextRun({ break: 1 });
};

const buildLink: NodeBuilder<"link"> = (node, ctx) => {
  const { children, url, title } = node;
  const anchor = ctx.bookmarks.get(url);
  if (url.startsWith("#") && !anchor) {
    ctx.warn(missingTargetMessage(url), node);
    return ctx.render(children);
  }
  const link = (runs: ParagraphChild[]) =>
    anchor
      ? new InternalHyperlink({
          anchor,
          tooltip: title || undefined,
          children: runs,
        })
      : new ExternalHyperlink({
          link: url,
          tooltip: title || undefined,
          children: runs,
        });
  // remark-parse nests autolinks in links, and applications read hyperlinks in hyperlinks differently, so put them next to each other
  // https://spec.commonmark.org/0.31.2/#links
  const results: ParagraphChild[] = [];
  const childCtx: Context = {
    ...ctx,
    style: { ...ctx.style, link: true },
  };
  let runs: ParagraphChild[] = [];
  for (const c of ctx.render(children, childCtx) as ParagraphChild[]) {
    if (c instanceof ExternalHyperlink || c instanceof InternalHyperlink) {
      if (runs.length) results.push(link(runs));
      runs = [];
      results.push(c);
    } else {
      runs.push(c);
    }
  }
  if (runs.length) results.push(link(runs));
  return results;
};

const buildLinkReference: NodeBuilder<"linkReference"> = (
  { children, identifier, position },
  ctx,
) => {
  const def = ctx.definition(identifier);
  if (def == null) {
    return ctx.render(children);
  }
  return ctx.render([
    { type: "link", children, url: def.url, title: def.title, position },
  ]);
};

const buildImage: NodeBuilder<"image"> = (node, ctx) => {
  const image = ctx.images.get(node.url);
  if (!image) {
    // Keep the description of the image if it can't be embedded
    return node.alt ? ctx.render([{ type: "text", value: node.alt }]) : null;
  }

  const transformation = imageTransformation(image, ctx);
  const altText =
    node.alt || node.title
      ? {
          name: "",
          description: node.alt ?? undefined,
          title: node.title ?? undefined,
        }
      : undefined;

  if (image.type === "svg") {
    return new ImageRun({
      type: image.type,
      data: image.data,
      transformation,
      // https://github.com/dolanmiu/docx/issues/1162#issuecomment-3228368003
      fallback: { type: "png", data: image.fallback },
      altText,
    });
  }
  return new ImageRun({
    type: image.type,
    data: image.data,
    transformation,
    altText,
  });
};

const buildImageReference: NodeBuilder<"imageReference"> = (node, ctx) => {
  const def = ctx.definition(node.identifier);
  if (def == null) {
    return null;
  }
  return ctx.render([
    {
      type: "image",
      url: def.url,
      alt: node.alt,
      title: def.title,
      position: node.position,
    },
  ]);
};

const buildFootnoteReference: NodeBuilder<"footnoteReference"> = (
  { identifier },
  ctx,
) => {
  const number = ctx.footnote.number(identifier);
  if (number != null) {
    // For multiple references to the same footnote
    // https://support.microsoft.com/en-us/word/field-codes-noteref-field
    return new SimpleField(
      // \h makes it a link, which can't be nested
      `NOTEREF _md_footnote_${number} \\f${ctx.style.link ? "" : " \\h"}`,
      {
        text: String(number),
        style:
          ctx.footnote.type === "endnote"
            ? ENDNOTE_REFERENCE_STYLE_ID
            : FOOTNOTE_REFERENCE_STYLE_ID,
      },
    );
  }
  if (ctx.inFootnote) {
    // Word can't have footnotes in footnotes
    return null;
  }
  return ctx.footnote.add(identifier).map(
    (n) =>
      new Bookmark({
        // https://learn.microsoft.com/en-us/office/vba/api/word.bookmarks.showhidden
        id: `_md_footnote_${n}`,
        children: [
          ctx.footnote.type === "endnote"
            ? new EndnoteReferenceRun(n)
            : new FootnoteReferenceRun(n),
        ],
      }),
  );
};

const buildInlineMath: NodeBuilder<"inlineMath"> = (node, ctx) => {
  return (
    docxMath(node, ctx) ?? ctx.render([{ type: "text", value: node.value }])
  );
};

const defaultBuilders: NodeBuilders = {
  paragraph: buildParagraph,
  heading: buildHeading,
  thematicBreak: buildThematicBreak,
  blockquote: buildBlockquote,
  list: buildList,
  listItem: buildListItem,
  table: buildTable,
  tableRow: noop,
  tableCell: buildTableCell,
  html: buildHtml,
  code: buildCode,
  definition: noop,
  footnoteDefinition: noop,
  text: buildText,
  emphasis: buildEmphasis,
  strong: buildStrong,
  delete: buildDelete,
  inlineCode: buildInlineCode,
  break: buildBreak,
  link: buildLink,
  linkReference: buildLinkReference,
  image: buildImage,
  imageReference: buildImageReference,
  footnoteReference: buildFootnoteReference,
  math: buildMath,
  inlineMath: buildInlineMath,
};

const loadWithFetch: LoadFn = async (url) => {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`${res.status} ${res.statusText}`);
  }
  return res.arrayBuffer();
};

const deepMerge = <T extends object>(a: T, b: T): T => {
  const res = { ...a };
  for (const k of Object.keys(b) as (keyof T)[]) {
    const prev = a[k];
    const next = b[k];
    // undefined is the same as not given, like in other options
    if (next === undefined) continue;
    if (Array.isArray(prev) && Array.isArray(next)) {
      res[k] = [...prev, ...next] as T[keyof T];
    } else if (prev && next && typeof prev === "object") {
      res[k] = deepMerge(prev, next);
    } else {
      res[k] = next;
    }
  }
  return res;
};

const supportedTypes = ["png", "jpg", "gif", "bmp", "svg"] as const;
type SupportedImageType = (typeof supportedTypes)[number];

const isSupportedType = (
  type: string | undefined,
): type is SupportedImageType => {
  if (!type) return false;
  if ((supportedTypes as readonly string[]).includes(type)) {
    return true;
  }
  return false;
};

const toArrayBuffer = (data: ArrayBuffer | Uint8Array): ArrayBuffer =>
  // copies a view, as Node.js Buffer may be one of a shared pool
  new Uint8Array(data).buffer;

export const mdastToDocx = async (
  node: mdast.Root,
  {
    plugins = [],
    image,
    title,
    subject,
    creator = "",
    keywords,
    description,
    styles = {},
    size,
    margin,
    orientation,
    spacing = 160,
    direction,
    background,
    thematicBreak = "page",
    footnotes = "footnote",
    cover,
    toc,
    pageNumbers,
    lineNumbers,
    protection,
    orderedListFormat,
  }: DocxOptions = {},
  file: VFile,
): Promise<Uint8Array> => {
  const warn: WarnFn = (reason, node) => {
    file.message(reason, { place: node?.position, source: "remark-docx" });
  };
  const definition = definitions(node);

  // Slugs can't always be bookmark names in Word, so generate them
  // https://learn.microsoft.com/en-us/openspecs/office_standards/ms-oi29500/da8b8f59-2af1-49d9-8553-f0c1ff2fb18d
  const slugger = new GithubSlugger();
  // Slugs are unique, so headings can be keyed by them
  const headings = new Map<string, mdast.Heading>();
  const fragments = new Map<string, string>();
  const nodeTypes = new Set<mdast.Nodes["type"]>();
  const imageUrls = new Map<string, mdast.Nodes>();
  const footnoteDefinitions = new Map<string, mdast.FootnoteDefinition>();
  const footnoteReferences = new Map<
    mdast.FootnoteDefinition | undefined,
    Set<string>
  >();
  const inlineHtml = new Map<mdast.Html, readonly mdast.RootContent[]>();
  const nodesInHtml = new Set<mdast.Nodes>();
  const fragmentsLinkedInHtml = new Set<string>();
  // Children with inline html joined, keyed by the original children
  const joinedChildren = new WeakMap<
    readonly mdast.RootContent[],
    mdast.RootContent[]
  >();
  visitParents(node, (n, ancestors) => {
    nodeTypes.add(n.type);
    switch (n.type) {
      case "footnoteDefinition":
        // The first definition takes precedence, like in HTML
        if (!footnoteDefinitions.has(n.identifier)) {
          footnoteDefinitions.set(n.identifier, n);
        }
        break;
      case "footnoteReference": {
        const parent = ancestors.findLast(
          (a) => a.type === "footnoteDefinition",
        );
        const references = footnoteReferences.get(parent);
        if (references) {
          references.add(n.identifier);
        } else {
          footnoteReferences.set(parent, new Set([n.identifier]));
        }
        break;
      }
      case "heading": {
        // Like GitHub, slug the rendered text
        const text = toString(n, {
          includeHtml: false,
          includeImageAlt: false,
        });
        headings.set(slugger.slug(text), n);
        break;
      }
      case "link":
      case "linkReference": {
        const url = n.type === "link" ? n.url : definition(n.identifier)?.url;
        if (url?.startsWith("#")) {
          try {
            const fragment = decodeURIComponent(url.slice(1));
            fragments.set(url, fragment);
            if (
              nodesInHtml.has(n) ||
              ancestors.some((a) => nodesInHtml.has(a))
            ) {
              fragmentsLinkedInHtml.add(fragment);
            }
          } catch {
            // Leave malformed fragments unlinked
          }
        }
        break;
      }
      case "image":
        imageUrls.set(n.url, n);
        break;
      case "imageReference": {
        const def = definition(n.identifier);
        if (def) {
          imageUrls.set(def.url, n);
        }
        break;
      }
      case "html":
        if (image) {
          // Collect <img> sources as docx.js reads them
          htmlToRuns(n.value, {
            images: (source) => {
              imageUrls.set(source, n);
              return undefined;
            },
          });
        }
        break;
    }

    // In markdown, inline raw HTML is split into a node per tag, with markdown parsed between them.
    // https://spec.commonmark.org/0.31.2/#raw-html
    // So join nodes from the start tag to the end tag into one node, to let docx.js parse them as HTML like browsers.
    // HTML in other parents is blocks. Parents of plugins don't tell what they have, so the ones in or with phrasing content have inline HTML.
    if (
      "children" in n &&
      n.children.some((c) => c.type === "html") &&
      (PHRASING_PARENTS.has(n.type) ||
        ancestors.some((a) => PHRASING_PARENTS.has(a.type)) ||
        n.children.some((c) => PHRASING_ONLY.has(c.type)))
    ) {
      const results: mdast.RootContent[] = [];
      // From the innermost
      const openTags: { name: string; html: mdast.Html }[] = [];
      let run: mdast.RootContent[] = [];
      const flush = (next?: mdast.RootContent) => {
        if (!run.length) return;
        // Spans the joined nodes, to report warnings at them
        const start = run[0]!.position?.start;
        const end = run.findLast((n) => n.position)?.position!.end;
        const node: mdast.Html = {
          type: "html",
          value: "",
          position: start && end && { start, end },
        };
        const last = run.at(-1)!;
        const prev = results.at(-1);
        if (prev && prev.type !== "break") {
          if (prev.type === "text") {
            // Whitespaces next to HTML are collapsed with the ones in it
            const [, value = "", spaces] = /^(.*[^ \t\n])?([ \t\n]*)$/s.exec(
              prev.value,
            )!;
            results[results.length - 1] = { ...prev, value };
            run.unshift({ type: "text", value: spaces! });
          }
          run.unshift(HTML_NEIGHBOR);
        }
        if (next || (last.type === "html" && /^<br[\s/>]/i.test(last.value))) {
          run.push(
            // Keep the neighbor out of tags not closed yet
            {
              type: "html",
              value: openTags.map((t) => `</${t.name}>`).join(""),
            },
            HTML_NEIGHBOR,
          );
        }
        inlineHtml.set(node, run);
        results.push(node);
        run = [];
      };
      for (let c of n.children) {
        const opened = openTags.length;
        const phrasing = isHtmlPhrasing(c);
        if (phrasing && !run.length) {
          // Nodes that can't be in HTML close the tags before them, so open them again to keep the formatting
          run = openTags
            .filter((t) => HTML_FORMATTING_TAG.test(t.name))
            .map((t) => t.html)
            .reverse();
        }
        visit(c, "html", (html) => {
          for (const [, close, name] of html.value.matchAll(HTML_TAG)) {
            const tag = name!.toLowerCase();
            if (!close) {
              openTags.unshift({ name: tag, html });
              continue;
            }
            const i = openTags.findIndex((t) => t.name === tag);
            if (i !== -1) {
              openTags.splice(i, 1);
            }
          }
        });
        if (phrasing) {
          if (c.type === "html" || opened || openTags.length) {
            nodesInHtml.add(c);
            run.push(c);
            continue;
          }
          if (run.length && c.type === "text") {
            const [, spaces, value] = /^([ \t\n]*)(.*)$/s.exec(c.value)!;
            run.push({ type: "text", value: spaces! });
            if (!value) continue;
            c = { ...c, value };
          }
        }
        flush(c);
        results.push(c);
      }
      flush();
      joinedChildren.set(n.children, results);
    }
  });

  const referenced = new Set(fragments.values());
  // Bookmark names keyed by heading or link url
  const bookmarks = new Map<mdast.Heading | string, string>();
  for (const [slug, heading] of headings) {
    if (referenced.has(slug)) {
      // https://learn.microsoft.com/en-us/office/vba/api/word.bookmarks.showhidden
      // TODO: docx/html adds "_" to fragments of links in html not starting with a letter, so keep the headings visible for now
      bookmarks.set(
        heading,
        `${fragmentsLinkedInHtml.has(slug) ? "" : "_"}md_heading_${bookmarks.size + 1}`,
      );
    }
  }
  for (const [url, fragment] of fragments) {
    // https://html.spec.whatwg.org/multipage/browsing-the-web.html#select-the-indicated-part
    // `_top` is Word's reserved bookmark for the top of the document
    const heading = headings.get(fragment);
    const anchor = heading
      ? bookmarks.get(heading)
      : /^(top)?$/i.test(fragment)
        ? "_top"
        : undefined;
    if (anchor) {
      bookmarks.set(url, anchor);
    }
  }

  const images = new Map<string, DocxImageData>();
  const { load = loadWithFetch, toPng }: ImageOptions =
    typeof image === "object" ? image : {};
  const readImage = async (
    input: ArrayBuffer | Uint8Array,
    name: string,
    node?: mdast.Nodes,
  ): Promise<DocxImageData | undefined> => {
    const data = toArrayBuffer(input);
    let size: ReturnType<typeof imageSize>;
    try {
      size = imageSize(new Uint8Array(data));
    } catch (e) {
      warn(`Failed to detect image type: ${name} ${e}`, node);
      return;
    }
    const { width, height, type } = size;
    if (isSupportedType(type) && type !== "svg") {
      return { type, width, height, data };
    }
    // Word can't show other images, and requires PNG as fallback of SVG
    if (!toPng) {
      warn(`toPng option is required to embed ${type}: ${name}`, node);
      return;
    }
    let png: ArrayBuffer;
    try {
      png = toArrayBuffer(await toPng({ buffer: data, width, height }));
    } catch (e) {
      warn(`Failed to convert image to png: ${name} ${e}`, node);
      return;
    }
    return type === "svg"
      ? { type, width, height, data, fallback: png }
      : { type: "png", width, height, data: png };
  };
  const pluginBuilders = await Promise.all(
    plugins.map((p) =>
      p({
        root: node,
        file,
        warn,
        images,
        readImage,
      }),
    ),
  );
  if (image) {
    await Promise.all(
      Array.from(imageUrls, async ([url, n]) => {
        // Images set by plugins take precedence.
        if (images.has(url)) {
          return;
        }
        let data: ArrayBuffer | Uint8Array;
        try {
          data = await load(url, file);
        } catch (e) {
          warn(`Failed to load image: ${url} ${e}`, n);
          return;
        }
        const loaded = await readImage(data, url, n);
        if (loaded) {
          images.set(url, loaded);
        }
      }),
    );
  }
  const layers: NodeBuilders[] = [...pluginBuilders, defaultBuilders];

  const pageWidth = toTwip(size?.width ?? sectionPageSizeDefaults.WIDTH);
  const pageHeight = toTwip(size?.height ?? sectionPageSizeDefaults.HEIGHT);
  const marginTop = toTwip(margin?.top ?? sectionMarginDefaults.TOP);
  const marginLeft = toTwip(margin?.left ?? sectionMarginDefaults.LEFT);
  const marginBottom = toTwip(margin?.bottom ?? sectionMarginDefaults.BOTTOM);
  const marginRight = toTwip(margin?.right ?? sectionMarginDefaults.RIGHT);
  const marginHeader = toTwip(margin?.header ?? sectionMarginDefaults.HEADER);
  const marginFooter = toTwip(margin?.footer ?? sectionMarginDefaults.FOOTER);
  const marginGutter = toTwip(margin?.gutter ?? sectionMarginDefaults.GUTTER);
  // docx swaps width and height of landscape pages
  const bodyWidth = orientation === "landscape" ? pageHeight : pageWidth;
  const bodyHeight = orientation === "landscape" ? pageWidth : pageHeight;
  const contentWidth = bodyWidth - marginLeft - marginRight - marginGutter;
  const contentHeight = bodyHeight - marginTop - marginBottom;
  const vertical = direction === "vertical";
  // https://learn.microsoft.com/en-us/openspecs/office_standards/ms-oi29500/e7017520-06b4-438f-97d2-3e49f247ca9f
  if (contentWidth <= 0 || contentHeight <= 0) {
    throw new Error("Margins leave no room on the page.");
  }

  // Numbered in the order of rendering
  const footnoteNumbers = new Map<string, number>();
  // Start numbers and the numbers of the last item by level, keyed by ordered list references
  const numberings = new Map<
    string,
    { starts: number[]; last: readonly number[] }
  >();

  const orderedMarkers = Array.from(
    { length: LIST_LEVELS },
    (_, i): ListMarker => {
      const format = orderedListFormat?.[i];
      if (format) {
        return { format, hanging: LIST_HANGING };
      }
      const text = `%${i + 1}.`;
      if (i % 3 === 0) {
        return { format: { text, format: "DECIMAL" }, hanging: LIST_HANGING };
      } else if (i % 3 === 1) {
        return {
          format: { text, format: "LOWER_LETTER" },
          hanging: LIST_HANGING,
        };
      } else {
        // Word aligns roman numerals to the right, closer to the text
        return { format: { text, format: "LOWER_ROMAN" }, hanging: 180 };
      }
    },
  );

  const ctx: Context = {
    render(nodes, c) {
      const results: DocxContent[] = [];
      render: for (const node of joinedChildren.get(nodes) ?? nodes) {
        for (const layer of layers) {
          const builder = layer[node.type] as
            NodeBuilder<mdast.RootContent["type"]> | undefined;
          if (builder) {
            const r = builder(node, c ?? this);
            if (r) {
              results.push(...(Array.isArray(r) ? r : [r]));
              continue render;
            }
          }
        }
        if (!(node.type in defaultBuilders)) {
          warn(`${node.type} node is not supported without plugins.`, node);
        }
      }
      return results;
    },
    width: vertical ? contentHeight : contentWidth,
    height: vertical ? contentWidth : contentHeight,
    direction,
    style: {},
    quote: 0,
    thematicBreak,
    definition,
    images,
    footnote: {
      type: footnotes,
      number: (identifier) => footnoteNumbers.get(identifier),
      add: function add(identifier) {
        const definition = footnoteDefinitions.get(identifier);
        if (!definition || footnoteNumbers.has(identifier)) {
          return [];
        }
        const numbers = [footnoteNumbers.size + 1];
        footnoteNumbers.set(identifier, numbers[0]!);
        for (const id of footnoteReferences.get(definition) ?? []) {
          // Footnotes referenced only from footnotes have no other place in the body
          if (!footnoteReferences.get(undefined)?.has(id)) {
            numbers.push(...add(id));
          }
        }
        return numbers;
      },
    },
    orderedId: (numbers, id) => {
      const level = numbers.length - 1;
      const number = numbers[level]!;
      const numbering = id && numberings.get(id);
      if (id && numbering) {
        const start = (numbering.starts[level] ??= number);
        const last = numbering.last[level];
        // Word counts up from the last item, or from the start number after an item of outer levels
        if (number === (last != null ? last + 1 : start)) {
          numbering.last = numbers;
          return id;
        }
      }
      // Number apart if Word would count differently from markdown
      const newId = `${ORDERED_LIST_REF}-${numberings.size + 1}`;
      numberings.set(newId, { starts: [...numbers], last: numbers });
      return newId;
    },
    orderedMarkers,
    bookmarks,
    inlineHtml,
    warn,
  };

  let coverPage: DocxContent[] = [];
  let rest = node.children;
  if (cover) {
    const end = rest.findIndex((n) => n.type === "thematicBreak");
    if (end === -1) {
      warn("No cover page because there is no thematicBreak after it.");
    } else {
      coverPage = ctx.render(rest.slice(0, end), { ...ctx, inCover: true });
      rest = rest.slice(end + 1);
    }
  }
  const body = ctx.render(rest);

  // Rendered after the body, as they may refer to any footnote in it
  const notes: { [id: number]: { children: (Paragraph | Table)[] } } = {};
  for (const [identifier, number] of footnoteNumbers) {
    notes[number] = {
      children: buildFootnote(footnoteDefinitions.get(identifier)!, ctx),
    };
  }

  const paragraphStyles: IParagraphStyleOptions[] = [];
  const characterStyles: ICharacterStyleOptions[] = [];
  const tableStyles: ITableStyleOptions[] = [];

  const tocOptions: TocOptions | undefined =
    toc === true ? {} : toc || undefined;
  if (tocOptions) {
    const { title: tocTitle, depth = 3 } = tocOptions;
    // Prepend from the last to the first
    if (body.length) {
      body.unshift(new Paragraph({ children: [new PageBreak()] }));
    }
    body.unshift(
      new TableOfContents(undefined, {
        headingStyleRange: `1-${depth}`,
        hyperlink: true,
        // https://support.microsoft.com/office/1f538bc4-60e6-4854-9f64-67754d78d05c
        // Most tables of contents in files saved by Word have \u and \z
        hideTabAndPageNumbersInWebView: true,
        useAppliedParagraphOutlineLevel: true,
      }),
    );
    if (tocTitle) {
      body.unshift(
        docxParagraph(
          {
            style: TOC_HEADING_STYLE_ID,
            children: ctx.render([
              { type: "text", value: tocTitle },
            ]) as ParagraphChild[],
          },
          ctx,
        ),
      );
      if (!styles.paragraphStyles?.some((s) => s.id === TOC_HEADING_STYLE_ID)) {
        // Outline level 9 (body text) keeps it out of the navigation pane.
        paragraphStyles.push({
          id: TOC_HEADING_STYLE_ID,
          name: TOC_HEADING_STYLE_NAME,
          basedOn: HeadingLevel.HEADING_1,
          paragraph: { outlineLevel: 9 },
        });
      }
    }
  }
  if (pageNumbers) {
    paragraphStyles.push({
      id: FOOTER_STYLE_ID,
      name: FOOTER_STYLE_NAME,
      basedOn: DEFAULT_PARAGRAPH_STYLE_ID,
      paragraph: { spacing: { after: 0, line: 240 } },
    });
  }
  if (nodeTypes.has("code")) {
    paragraphStyles.push({
      id: CODE_STYLE_ID,
      name: CODE_STYLE_NAME,
      basedOn: DEFAULT_PARAGRAPH_STYLE_ID,
      paragraph: { spacing: { after: 0, line: 240 } },
    });
  }
  if (nodeTypes.has("blockquote")) {
    paragraphStyles.push({
      id: QUOTE_STYLE_ID,
      name: QUOTE_STYLE_NAME,
      basedOn: DEFAULT_PARAGRAPH_STYLE_ID,
      next: DEFAULT_PARAGRAPH_STYLE_ID,
      quickFormat: true,
      paragraph: {
        indent: { left: QUOTE_INDENT, right: QUOTE_INDENT },
      },
    });
  }
  if (nodeTypes.has("inlineCode")) {
    characterStyles.push({
      id: INLINE_CODE_STYLE_ID,
      name: INLINE_CODE_STYLE_NAME,
      basedOn: DEFAULT_CHARACTER_STYLE_ID,
      run: {
        // The value is source code, not natural language to check spelling
        noProof: true,
        shading: { type: "clear", fill: "BFBFBF" },
      },
    });
  }
  // HTML can have tables
  if (nodeTypes.has("table") || nodeTypes.has("html")) {
    const border = { style: "single", size: 4, color: "auto" } as const;
    tableStyles.push({
      id: TABLE_STYLE_ID,
      name: TABLE_STYLE_NAME,
      basedOn: DEFAULT_TABLE_STYLE_ID,
      paragraph: { spacing: { after: 0, line: 240 } },
      table: {
        borders: {
          top: border,
          left: border,
          bottom: border,
          right: border,
          insideHorizontal: border,
          insideVertical: border,
        },
      },
    });
  }

  const orderedLevels = numberingLevels((i) => orderedMarkers[i]!);

  const page: ISectionPropertiesOptions["page"] = {
    textDirection: vertical ? "tbRl" : undefined,
    size: { width: pageWidth, height: pageHeight, orientation },
    margin: {
      top: marginTop,
      left: marginLeft,
      bottom: marginBottom,
      right: marginRight,
      header: marginHeader,
      footer: marginFooter,
      gutter: marginGutter,
    },
  };
  // https://learn.microsoft.com/en-us/openspecs/office_standards/ms-oi29500/a910e9f7-f95f-49ad-ad23-68ea9a7922cd
  const endnoteProperties: ISectionPropertiesOptions["endnoteProperties"] =
    footnotes === "endnote"
      ? { numberFormat: { type: NumberFormat.DECIMAL } }
      : undefined;
  const sections: ISectionOptions[] = [];
  // Empty sections would be empty pages
  if (coverPage.length) {
    sections.push({
      properties: { page, endnoteProperties },
      children: separateTables(coverPage, ctx) as FileChild[],
    });
  }
  // Documents need a section for the settings of pages, even if they are empty
  if (body.length || !coverPage.length) {
    sections.push({
      footers: pageNumbers
        ? {
            default: new Footer({
              children: [
                new Paragraph({
                  style: FOOTER_STYLE_ID,
                  alignment: AlignmentType.CENTER,
                  children: [new TextRun({ children: [PageNumber.CURRENT] })],
                }),
              ],
            }),
          }
        : undefined,
      properties: {
        lineNumbers: lineNumbers
          ? {
              // https://learn.microsoft.com/en-us/openspecs/office_standards/ms-oi29500/c4252e13-48d2-4ac9-9fb5-3b276d02be30
              countBy: 1,
              restart: LineNumberRestartFormat.CONTINUOUS,
            }
          : undefined,
        page: {
          ...page,
          pageNumbers: coverPage.length ? { start: 1 } : undefined,
        },
        endnoteProperties,
      },
      children: separateTables(body, ctx) as FileChild[],
    });
  }

  const documentOptions: IPropertiesOptions = {
    title,
    subject,
    // docx.js names them "Un-named" if not set
    creator,
    lastModifiedBy: creator,
    keywords,
    description,
    styles: deepMerge<IStylesOptions>(
      {
        // styles option is merged into these defaults, with the defaults of docx.js that it drops for a style given in part
        default: {
          document: {
            paragraph: {
              // The line spacing of Word's default template (2013 - 2023)
              spacing: { after: toTwip(spacing), line: 259 },
              // For paragraphs not from Markdown, such as the table of contents
              bidirectional: direction === "rtl" || undefined,
            },
            // The size of Word's default template (2007 - 2023), as Word shows texts in 10pt without it
            run: { size: 22 },
          },
          title: {
            run: { size: 56 },
            paragraph: { spacing: { after: 0, line: 240 } },
          },
          listParagraph: {
            paragraph: {
              indent: { left: LIST_INDENT },
              contextualSpacing: true,
            },
          },
          // keepNext and keepLines as in Word's built-in heading styles, and outline levels for the navigation pane and the TOC
          // The spacing of headings is of Word's default template (2013 - 2023)
          heading1: {
            paragraph: {
              keepNext: true,
              keepLines: true,
              spacing: { before: 240, after: 0 },
              outlineLevel: 0,
            },
            run: { color: "2E74B5", size: 32 },
          },
          heading2: {
            paragraph: {
              keepNext: true,
              keepLines: true,
              spacing: { before: 40, after: 0 },
              outlineLevel: 1,
            },
            run: { color: "2E74B5", size: 26 },
          },
          heading3: {
            paragraph: {
              keepNext: true,
              keepLines: true,
              spacing: { before: 40, after: 0 },
              outlineLevel: 2,
            },
            run: { color: "1F4D78", size: 24 },
          },
          heading4: {
            paragraph: {
              keepNext: true,
              keepLines: true,
              spacing: { before: 40, after: 0 },
              outlineLevel: 3,
            },
            run: { color: "2E74B5", italics: true },
          },
          heading5: {
            paragraph: {
              keepNext: true,
              keepLines: true,
              spacing: { before: 40, after: 0 },
              outlineLevel: 4,
            },
            run: { color: "2E74B5" },
          },
          heading6: {
            paragraph: {
              keepNext: true,
              keepLines: true,
              spacing: { before: 40, after: 0 },
              outlineLevel: 5,
            },
            run: { color: "1F4D78" },
          },
          hyperlink: {
            run: { color: "0563C1", underline: { type: UnderlineType.SINGLE } },
          },
          footnoteReference: { run: { superScript: true } },
          footnoteText: {
            paragraph: {
              spacing: { after: 0, line: 240, lineRule: LineRuleType.AUTO },
            },
            run: { size: 20 },
          },
          endnoteReference: { run: { superScript: true } },
          endnoteText: {
            paragraph: {
              spacing: { after: 0, line: 240, lineRule: LineRuleType.AUTO },
            },
            run: { size: 20 },
          },
        },
        paragraphStyles,
        characterStyles,
        tableStyles,
      },
      styles,
    ),
    background,
    protection,
    // Loaded only when used, because docx/layout is large
    pageNumbers: tocOptions
      ? (await import("docx/layout")).estimatePageNumbersWith({ guess: true })
      : undefined,
    sections,
    footnotes: footnotes === "endnote" ? undefined : notes,
    endnotes: footnotes === "endnote" ? notes : undefined,
    numbering: {
      config: [
        {
          reference: BULLET_LIST_REF,
          // The characters and fonts of bullets of Word
          levels: numberingLevels((i) => {
            if (i % 3 === 0) {
              return {
                format: { text: "\uF0B7", format: "BULLET" },
                hanging: LIST_HANGING,
                font: "Symbol",
              };
            } else if (i % 3 === 1) {
              return {
                format: { text: "o", format: "BULLET" },
                hanging: LIST_HANGING,
                font: "Courier New",
              };
            } else {
              return {
                format: { text: "\uF0A7", format: "BULLET" },
                hanging: LIST_HANGING,
                font: "Wingdings",
              };
            }
          }),
        },
        ...Array.from(numberings, ([reference, { starts }]) => ({
          reference,
          levels: orderedLevels.map((l, i) =>
            starts[i] != null ? { ...l, start: starts[i] } : l,
          ),
        })),
        {
          reference: TASK_LIST_REF,
          levels: numberingLevels(() => ({
            format: { text: "", format: "BULLET" },
            hanging: LIST_HANGING,
            suffix: LevelSuffix.NOTHING,
          })),
        },
      ],
    },
  };
  const doc = new Document(
    pluginBuilders.reduce(
      (options, b) => b.$document?.(options) ?? options,
      documentOptions,
    ),
  );

  // HACK: docx.js has no option to remove default numbering definitions from .docx. So do it here for now.
  // https://github.com/dolanmiu/docx/blob/master/src/file/numbering/numbering.ts
  const defaultBulletKey = "default-bullet-numbering";
  const _numbering = (doc as any).numbering;
  _numbering.abstractNumberingMap.delete(defaultBulletKey);
  _numbering.concreteNumberingMap.delete(defaultBulletKey);

  return new Uint8Array(await Packer.toArrayBuffer(doc));
};
