import {
  Bookmark,
  CommentRangeEnd,
  CommentRangeStart,
  CommentReference,
  DeletedTextRun,
  Header,
  InsertedTextRun,
  Paragraph,
  SectionType,
  SimpleField,
  TextRun,
  type FileChild,
  type ICommentOptions,
  type ISectionOptions,
  type ParagraphChild,
} from "docx";
import {
  Bibliography,
  Citation,
  createBibliography,
  type Source,
} from "docx/bibliography";
import { toString } from "mdast-util-to-string";
import { visit } from "unist-util-visit";
import type {} from "remark-directive";
import type { DocxOptions, RemarkDocxPlugin } from "../src";

/**
 * `:comment[text]{text="..." author="..." date="..."}` as a comment of Word
 */
const commentPlugin: RemarkDocxPlugin = async () => {
  const comments: ICommentOptions[] = [];
  return {
    textDirective: (node, ctx) => {
      if (node.name !== "comment") {
        return null;
      }
      const id = comments.length;
      const { author, date, text } = node.attributes ?? {};
      comments.push({
        id,
        author: author ?? undefined,
        date: date ? new Date(date) : undefined,
        children: [new Paragraph(text ?? "")],
      });
      return [
        new CommentRangeStart(id),
        ...ctx.render(node.children),
        new CommentRangeEnd(id),
        new TextRun({ children: [new CommentReference(id)] }),
      ];
    },
    $document: (options) => ({
      ...options,
      comments: {
        children: [...(options.comments?.children ?? []), ...comments],
      },
    }),
  };
};

/**
 * `:ins[text]{author="..." date="..."}` and `:del[text]{author="..." date="..."}` as tracked changes of Word
 */
const trackedChangePlugin: RemarkDocxPlugin = async () => {
  let id = 0;
  return {
    textDirective: (node) => {
      if (node.name !== "ins" && node.name !== "del") {
        return null;
      }
      const { author, date } = node.attributes ?? {};
      const options = {
        id: id++,
        author: author ?? "",
        date: new Date(date ?? Date.now()).toISOString(),
        text: toString(node),
      };
      return node.name === "ins"
        ? new InsertedTextRun(options)
        : new DeletedTextRun(options);
    },
  };
};

/**
 * `::figure[caption]{#id}` and `::table[caption]{#id}` as numbered captions of Word, and `:ref[id]` as references to them such as "Figure 1"
 */
const captionPlugin: RemarkDocxPlugin = async ({ root }) => {
  const LABELS: Record<string, string> = { figure: "Figure", table: "Table" };
  const counts: Record<string, number> = {};
  const numbers = new Map<object, number>();
  const references = new Map<string, { bookmark: string; text: string }>();
  // Numbered before conversion, as references can come before their captions
  visit(root, "leafDirective", (node) => {
    const label = LABELS[node.name];
    if (!label) {
      return;
    }
    const number = (counts[label] = (counts[label] ?? 0) + 1);
    numbers.set(node, number);
    const id = node.attributes?.["id"];
    if (id) {
      references.set(id, {
        // Word allows only letters, digits and underscores
        bookmark: `_Ref_${id.replace(/\W/g, "_")}`,
        text: `${label} ${number}`,
      });
    }
  });

  return {
    leafDirective: (node, ctx) => {
      const label = LABELS[node.name];
      if (!label) {
        return null;
      }
      const number: ParagraphChild[] = [
        new TextRun(`${label} `),
        new SimpleField(`SEQ ${label} \\* ARABIC`, String(numbers.get(node))),
      ];
      const reference = references.get(node.attributes?.["id"] ?? "");
      return new Paragraph({
        style: "Caption",
        children: [
          ...(reference
            ? [new Bookmark({ id: reference.bookmark, children: number })]
            : number),
          new TextRun(": "),
          ...(ctx.render(node.children) as ParagraphChild[]),
        ],
      });
    },
    textDirective: (node, ctx) => {
      if (node.name !== "ref") {
        return null;
      }
      const id = toString(node);
      const reference = references.get(id);
      if (!reference) {
        ctx.warn(`No caption has the id: ${id}`, node);
        return ctx.render(node.children);
      }
      return new SimpleField(`REF ${reference.bookmark} \\h`, reference.text);
    },
    $document: (options) => ({
      ...options,
      styles: {
        ...options.styles,
        paragraphStyles: [
          ...(options.styles?.paragraphStyles ?? []),
          // Word's built-in "Caption" style
          {
            id: "Caption",
            name: "caption",
            basedOn: "Normal",
            next: "Normal",
            quickFormat: true,
            paragraph: { spacing: { after: 200, line: 240 } },
            run: { italics: true, color: "44546A", size: 18 },
          },
        ],
      },
    }),
  };
};

/**
 * `:cite[key, key]{pages="..."}` as citations of Word in the style of the document, and `::references` as the list of the cited sources
 */
const citationPlugin = (sources: readonly Source[]): RemarkDocxPlugin => {
  return async () => ({
    textDirective: (node, ctx) => {
      if (node.name !== "cite") {
        return null;
      }
      const keys = toString(node)
        .split(",")
        .map((k) => k.trim());
      const unknown = keys.filter((k) => !sources.some((s) => s.tag === k));
      if (unknown.length) {
        ctx.warn(`No source has the key: ${unknown.join(", ")}`, node);
        return ctx.render(node.children);
      }
      return new Citation(
        keys.map((source) => ({
          source,
          pages: node.attributes?.["pages"] ?? undefined,
        })),
      );
    },
    leafDirective: (node) =>
      node.name === "references" ? new Bibliography() : null,
    $document: (options) => ({
      ...options,
      bibliography: createBibliography({ style: "apa", sources }),
    }),
  });
};

/**
 * `:::header` as the header of every page
 */
const headerPlugin: RemarkDocxPlugin = async () => {
  let header: Paragraph[] | undefined;
  return {
    containerDirective: (node, ctx) => {
      if (node.name !== "header") {
        return null;
      }
      header = ctx.render(node.children) as Paragraph[];
      return [];
    },
    $document: (options) =>
      header
        ? {
            ...options,
            sections: options.sections.map((s) => ({
              ...s,
              headers: {
                ...s.headers,
                default: new Header({ children: header! }),
              },
            })),
          }
        : options,
  };
};

/**
 * `:::columns{count=2}` as a part of the page in columns, such as the body of a paper under its title and abstract
 */
const columnsPlugin: RemarkDocxPlugin = async () => {
  const SPACE = 480;
  const starts = new Map<FileChild, number>();
  const ends = new Set<FileChild>();
  return {
    containerDirective: (node, ctx) => {
      if (node.name !== "columns") {
        return null;
      }
      const count = Number(node.attributes?.["count"] ?? 2);
      // Marks where the sections of Word are divided
      const start = new Paragraph({});
      const end = new Paragraph({});
      starts.set(start, count);
      ends.add(end);
      return [
        start,
        ...ctx.render(node.children, {
          ...ctx,
          // Pictures are fitted to the column
          width: (ctx.width - SPACE * (count - 1)) / count,
        }),
        end,
      ];
    },
    $document: (options) => ({
      ...options,
      sections: options.sections.flatMap((section) => {
        const parts: (ISectionOptions & { children: FileChild[] })[] = [
          { ...section, children: [] },
        ];
        for (const child of section.children) {
          const count = starts.get(child);
          if (count || ends.has(child)) {
            parts.push({
              ...section,
              properties: {
                ...section.properties,
                // On the same page as the part before
                type: SectionType.CONTINUOUS,
                column: count
                  ? { count, space: SPACE }
                  : section.properties?.column,
                // Continue the page numbers of the part before
                page: { ...section.properties?.page, pageNumbers: undefined },
              },
              children: [],
            });
          } else {
            parts.at(-1)!.children.push(child);
          }
        }
        return parts.filter((p, i) => !i || p.children.length);
      }),
    }),
  };
};

/**
 * What proceedings ask of papers: a serif font in 10pt and plain headings
 */
export const directiveOptions: DocxOptions = {
  pageNumbers: true,
  styles: {
    default: {
      document: {
        run: { font: "Times New Roman", size: 20 },
        paragraph: { spacing: { after: 120, line: 240 } },
      },
      heading1: {
        run: { color: "000000", bold: true, size: 36 },
        paragraph: { alignment: "center", spacing: { after: 240 } },
      },
      heading2: {
        run: { color: "000000", bold: true, size: 22 },
        paragraph: { spacing: { before: 200, after: 80 } },
      },
    },
  },
};

export const directivePlugins = [
  commentPlugin,
  trackedChangePlugin,
  captionPlugin,
  citationPlugin([
    {
      tag: "tanaka2019",
      type: "journalArticle",
      authors: [
        { lastName: "Tanaka", firstName: "Haruto" },
        { lastName: "Ito", firstName: "Mei" },
      ],
      title: "Cover crops and soil erosion on sloping fields",
      journalName: "Journal of Soil Conservation Studies",
      year: 2019,
      volume: 41,
      issue: 2,
      pages: "88-97",
    },
    {
      tag: "okafor2021",
      type: "journalArticle",
      authors: [{ lastName: "Okafor", firstName: "Chidi" }],
      title: "Organic matter after ten years of winter cover",
      journalName: "Field Agronomy Letters",
      year: 2021,
      volume: 12,
      pages: "301-310",
    },
    {
      tag: "lindqvist2017",
      type: "book",
      authors: [{ lastName: "Lindqvist", firstName: "Sara" }],
      title: "Water in cropped soils",
      publisher: "Northfield Press",
      city: "Uppsala",
      year: 2017,
    },
  ]),
  columnsPlugin,
  headerPlugin,
];
