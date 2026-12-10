import type { Paragraph, ParagraphChild, Table, TableOfContents } from "docx";
import type * as mdast from "mdast";
import type { GetDefinition } from "mdast-util-definitions";
import type { VFile } from "vfile";
import type { SupportedImageType } from "./utils.js";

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
  level: number;
  continuation?: boolean;
  tight?: boolean;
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
  id: (id: string) => number;
  set: (id: number, children: Paragraph[]) => void;
};

export type ThematicBreakType = "page" | "section" | "line";

export type Context = Readonly<{
  render: (node: readonly mdast.RootContent[], ctx?: Context) => DocxContent[];
  width: number;
  height: number;
  style: StyleContext;
  quote?: number;
  list?: ListContext;
  inFootnote?: boolean;
  thematicBreak: ThematicBreakType;
  rtl?: boolean;
  definition: GetDefinition;
  images: ReadonlyMap<string, DocxImageData | null>;
  footnote: FootnoteRegistry;
  orderedId: () => string;
  orderedStart: (id: string, level: number, start: number) => void;
  bookmarks: ReadonlyMap<mdast.Heading | string, string>;
  inlineHtml: ReadonlyMap<mdast.Html, readonly mdast.RootContent[]>;
  file: VFile;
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
    images: Map<string, DocxImageData | null>;
    readImage: (
      data: ArrayBuffer | Uint8Array,
      name: string,
    ) => Promise<DocxImageData | undefined>;
  }>,
) => Promise<NodeBuilders>;
