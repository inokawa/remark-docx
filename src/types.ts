import type { Paragraph, ParagraphChild, Table, TableOfContents } from "docx";
import type * as mdast from "mdast";
import type { GetDefinition } from "mdast-util-definitions";
import type { VFile } from "vfile";
import type { SupportedImageType } from "./mdast-util-to-docx.js";

export type DocxContent = Paragraph | Table | TableOfContents | ParagraphChild;

type KnownNodeType = mdast.RootContent["type"];

type MdastNode<T extends KnownNodeType> = Extract<
  mdast.RootContent,
  { type: T }
>;

export type DocxImageData = Readonly<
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

export type ListContext = Readonly<{
  numbers: readonly number[];
  continuation?: boolean;
  tight?: boolean;
  end?: boolean;
  meta: Readonly<
    | {
        type: "bullet";
      }
    | {
        type: "ordered";
        reference: string;
      }
    | {
        type: "task";
        checked: boolean;
      }
  >;
}>;

export type FootnoteRegistry = {
  number: (identifier: string) => number | undefined;
  add: (identifier: string) => number[];
};

export type ThematicBreakType = "page" | "section" | "line";

export type DirectionType = "ltr" | "rtl" | "vertical";

export type WarnFn = (reason: string, node?: mdast.Nodes) => void;

export type Context = Readonly<{
  render: (node: readonly mdast.RootContent[], ctx?: Context) => DocxContent[];
  width: number;
  height: number;
  style: StyleContext;
  quote?: number;
  list?: ListContext;
  inFootnote?: boolean;
  inCover?: boolean;
  thematicBreak: ThematicBreakType;
  direction?: DirectionType;
  definition: GetDefinition;
  images: ReadonlyMap<string, DocxImageData | null>;
  footnote: FootnoteRegistry;
  orderedId: (numbers: readonly number[], id?: string) => string;
  bookmarks: ReadonlyMap<mdast.Heading | string, string>;
  sectionBreak: Paragraph;
  inlineHtml: ReadonlyMap<mdast.Html, readonly mdast.RootContent[]>;
  warn: WarnFn;
}>;

export type NodeBuilder<T extends KnownNodeType> = (
  node: MdastNode<T>,
  ctx: Context,
) => DocxContent | DocxContent[] | null;

export type NodeBuilders = {
  [K in KnownNodeType]?: NodeBuilder<K>;
};

export type RemarkDocxPlugin = (
  ctx: Readonly<{
    root: mdast.Root;
    file: VFile;
    warn: WarnFn;
    images: Map<string, DocxImageData | null>;
    readImage: (
      data: ArrayBuffer | Uint8Array,
      name: string,
    ) => Promise<DocxImageData | undefined>;
  }>,
) => Promise<NodeBuilders>;
