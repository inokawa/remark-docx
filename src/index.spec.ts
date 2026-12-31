import { vitest, beforeEach, afterEach, it, describe, expect } from "vitest";
import fs from "fs/promises";
import path from "path";
import { unified } from "unified";
import markdown from "remark-parse";
import gfm from "remark-gfm";
import frontmatter from "remark-frontmatter";
import math from "remark-math";
import directive from "remark-directive";
import Zip from "adm-zip";
import prettier from "prettier";
import { Paragraph, TextRun, type ParagraphChild } from "docx";
import docx, {
  toTwip,
  type DocxOptions,
  type RemarkDocxPlugin,
} from "./index.js";
import { shikiPlugin } from "./plugins/shiki/index.js";
import { codeToImagePlugin } from "./plugins/code-to-image/index.js";
import { mermaidPlugin } from "./plugins/mermaid/index.js";
import { readFile } from "fs/promises";

const FIXTURE_PATH = "../fixtures";

const fixturesDir = path.join(__dirname, FIXTURE_PATH);

// mock unique id
beforeEach(() => {
  vitest.spyOn(global.Math, "random").mockReturnValue(0.123456789);
});
afterEach(() => {
  vitest.spyOn(global.Math, "random").mockRestore();
});

const loaded = new Map<string, ArrayBuffer>();
const dummyImage = async (url: string): Promise<ArrayBuffer> => {
  if (loaded.has(url)) {
    return loaded.get(url)!;
  }

  const img = await readFile(path.join(fixturesDir, "images/img.png"));

  return img.buffer;
};

const readXml = (docx: Uint8Array | string, name: string): string =>
  new Zip(Buffer.from(docx)).readAsText(name);

const listMedia = (docx: Uint8Array | string): string[] =>
  new Zip(Buffer.from(docx))
    .getEntries()
    .map((e) => e.entryName)
    .filter((n) => n.startsWith("word/media/"));

const readExtents = (docx: Uint8Array): [number, number][] => {
  const xml = readXml(docx, "word/document.xml");
  return [...xml.matchAll(/<wp:extent cx="(\d+)" cy="(\d+)"/g)].map((m) => [
    Math.round(Number(m[1]) / 9525),
    Math.round(Number(m[2]) / 9525),
  ]);
};

describe("e2e", () => {
  const processor = (options: DocxOptions = {}) => {
    return unified()
      .use(markdown)
      .use(gfm)
      .use(frontmatter, ["yaml", "toml"])
      .use(math)
      .use(docx, options);
  };

  async function* readDocx(buffer: Uint8Array | string) {
    const z = new Zip(Buffer.from(buffer));
    for (const e of z.getEntries()) {
      if (e.entryName.match(/word\/.*\.xml$/)) {
        const xml = await prettier.format(z.readAsText(e), {
          parser: "xml",
          plugins: ["@prettier/plugin-xml"],
          xmlWhitespaceSensitivity: "preserve",
        });
        yield xml;
      }
    }
  }

  it("writes a page-number field in the footer when requested", async () => {
    const result = await processor({ pageNumbers: true }).process("content");
    expect(readXml(result.value, "word/document.xml")).toContain(
      "<w:footerReference",
    );
    expect(readXml(result.value, "word/footer1.xml")).toMatch(
      /<w:instrText[^>]*>\s*PAGE\s*<\/w:instrText>/,
    );
  });

  it("protection", async () => {
    const settings = async (protection: DocxOptions["protection"]) => {
      const file = await processor({ protection }).process("content");
      return readXml(file.value, "word/settings.xml");
    };
    expect(await settings(undefined)).not.toContain("<w:documentProtection");
    expect(await settings({ type: "comments" })).toMatch(
      /<w:documentProtection w:edit="comments" w:enforcement="(true|1)"\/>/,
    );
    const xml = await settings({ type: "readOnly", password: "secret" });
    expect(xml).toMatch(/<w:documentProtection w:edit="readOnly" [^>]*w:hash=/);
    expect(xml).not.toContain("secret");
  });

  it("empty document", async () => {
    const file = await processor({ orientation: "landscape" }).process("");
    expect(readXml(file.value, "word/document.xml")).toContain(
      '<w:pgSz w:w="16838" w:h="11906" w:orient="landscape"/>',
    );
  });

  it("author", async () => {
    const named = await processor({ creator: "Alice" }).process("content");
    const namedXml = readXml(named.value, "docProps/core.xml");
    expect(namedXml).toContain("<dc:creator>Alice</dc:creator>");
    expect(namedXml).toContain("<cp:lastModifiedBy>Alice</cp:lastModifiedBy>");

    const unnamed = await processor().process("content");
    const unnamedXml = readXml(unnamed.value, "docProps/core.xml");
    expect(unnamedXml).not.toContain("<dc:creator");
    expect(unnamedXml).not.toContain("<cp:lastModifiedBy");
  });

  it("article", async () => {
    const md = await fs.readFile(path.join(fixturesDir, "article.md"));
    const file = await processor().process(md);
    for await (const xml of readDocx(file.value)) {
      expect(xml).toMatchSnapshot();
    }
  });

  it("article rtl", async () => {
    const md = await fs.readFile(path.join(fixturesDir, "article.md"));
    const file = await processor({ direction: "rtl" }).process(md);
    for await (const xml of readDocx(file.value)) {
      expect(xml).toMatchSnapshot();
    }
  });

  it("rtl", async () => {
    const md = await fs.readFile(path.join(fixturesDir, "rtl.md"));
    const file = await processor({
      direction: "rtl",
      toc: { title: "المحتويات" },
      plugins: [shikiPlugin({ theme: "github-light" })],
    }).process(md);
    for await (const xml of readDocx(file.value)) {
      expect(xml).toMatchSnapshot();
    }
  });

  it("blockquote", async () => {
    const md = await fs.readFile(path.join(fixturesDir, "blockquote.md"));
    const file = await processor().process(md);
    for await (const xml of readDocx(file.value)) {
      expect(xml).toMatchSnapshot();
    }
  });

  it("break", async () => {
    const md = await fs.readFile(path.join(fixturesDir, "break.md"));
    const file = await processor().process(md);
    expect(file.messages.map(String)).toEqual([
      "42:5-42:8: Page breaks can't be in footnotes, leaving it out.",
    ]);
    for await (const xml of readDocx(file.value)) {
      expect(xml).toMatchSnapshot();
    }
  });

  it("break with cover", async () => {
    const md = await fs.readFile(path.join(fixturesDir, "break.md"));
    const file = await processor({
      cover: true,
      toc: { title: "Contents" },
      pageNumbers: true,
      lineNumbers: true,
      footnotes: "endnote",
      styles: {
        default: { document: { paragraph: { spacing: { after: 0 } } } },
      },
      thematicBreak: "line",
    }).process(md);
    for await (const xml of readDocx(file.value)) {
      expect(xml).toMatchSnapshot();
    }
  });

  it("footnotes", async () => {
    const md = await fs.readFile(path.join(fixturesDir, "footnotes.md"));
    const file = await processor().process(md);
    for await (const xml of readDocx(file.value)) {
      expect(xml).toMatchSnapshot();
    }
  });

  it("footnotes as endnotes", async () => {
    const md = await fs.readFile(path.join(fixturesDir, "footnotes.md"));
    const file = await processor({ footnotes: "endnote" }).process(md);
    for await (const xml of readDocx(file.value)) {
      expect(xml).toMatchSnapshot();
    }
  });

  it("styles changing default styles in part", async () => {
    const md = await fs.readFile(path.join(fixturesDir, "article.md"));
    const file = await processor({
      styles: {
        default: {
          title: { run: { font: "Arial" } },
          heading1: { run: { font: "Arial" } },
          heading2: { run: { font: "Arial" } },
          heading3: { run: { font: "Arial" } },
          heading4: { run: { font: "Arial" } },
          heading5: { run: { font: "Arial" } },
          heading6: { run: { font: "Arial" } },
          hyperlink: { run: { bold: true } },
          footnoteReference: { run: { color: "FF0000" } },
          footnoteText: { paragraph: { spacing: { before: 120 } } },
          endnoteReference: { run: { color: "FF0000" } },
          endnoteText: { paragraph: { spacing: { before: 120 } } },
        },
      },
    }).process(md);
    for await (const xml of readDocx(file.value)) {
      expect(xml).toMatchSnapshot();
    }
  });

  it("heading", async () => {
    const md = await fs.readFile(path.join(fixturesDir, "heading.md"));
    const file = await processor().process(md);
    for await (const xml of readDocx(file.value)) {
      expect(xml).toMatchSnapshot();
    }
  });

  it("heading toc", async () => {
    const md = await fs.readFile(path.join(fixturesDir, "heading.md"));
    const file = await processor({ toc: true }).process(md);
    for await (const xml of readDocx(file.value)) {
      expect(xml).toMatchSnapshot();
    }
  });

  it("heading toc with options", async () => {
    const md = await fs.readFile(path.join(fixturesDir, "heading.md"));
    const file = await processor({
      toc: { title: "Contents", depth: 6 },
    }).process(md);
    for await (const xml of readDocx(file.value)) {
      expect(xml).toMatchSnapshot();
    }
  });

  it("paragraph", async () => {
    const md = await fs.readFile(path.join(fixturesDir, "paragraph.md"));
    const file = await processor().process(md);
    for await (const xml of readDocx(file.value)) {
      expect(xml).toMatchSnapshot();
    }
  });

  it("characters", async () => {
    const md = await fs.readFile(path.join(fixturesDir, "characters.md"));
    const file = await processor().process(md);
    for await (const xml of readDocx(file.value)) {
      expect(xml).toMatchSnapshot();
    }
  });

  it("decoration", async () => {
    const md = await fs.readFile(path.join(fixturesDir, "decoration.md"));
    const file = await processor({
      image: { load: dummyImage },
    }).process(md);
    for await (const xml of readDocx(file.value)) {
      expect(xml).toMatchSnapshot();
    }
  });

  it("link", async () => {
    const md = await fs.readFile(path.join(fixturesDir, "link.md"));
    const file = await processor({
      image: { load: dummyImage },
    }).process(md);
    for await (const xml of readDocx(file.value)) {
      expect(xml).toMatchSnapshot();
    }
  });

  it("link heading", async () => {
    const md = await fs.readFile(path.join(fixturesDir, "link-heading.md"));
    const file = await processor().process(md);
    expect(file.messages.map(String)).toEqual([
      "13:3-13:22: No heading for link to #missing is found, falling back to text.",
      "14:3-14:25: No heading for link to #%E0%A4%A is found, falling back to text.",
    ]);
    for await (const xml of readDocx(file.value)) {
      expect(xml).toMatchSnapshot();
    }
  });

  it("image", async () => {
    const md = await fs.readFile(path.join(fixturesDir, "image.md"));
    const file = await processor({
      image: { load: dummyImage },
    }).process(md);
    for await (const xml of readDocx(file.value)) {
      expect(xml).toMatchSnapshot();
    }
  });

  it("svg", async () => {
    const file = await processor({
      image: {
        load: async () => {
          const img = await fs.readFile(
            path.join(fixturesDir, "images/tiger.svg"),
          );
          return img.buffer;
        },
      },
    }).process(`svg ![tiger](image.svg) test`);
    for await (const xml of readDocx(file.value)) {
      expect(xml).toMatchSnapshot();
    }
  });

  it("table align", async () => {
    const md = await fs.readFile(path.join(fixturesDir, "table-align.md"));
    const file = await processor().process(md);
    for await (const xml of readDocx(file.value)) {
      expect(xml).toMatchSnapshot();
    }
  });

  it("svg with toPng", async () => {
    const file = await processor({
      image: {
        load: async () => {
          const img = await fs.readFile(
            path.join(fixturesDir, "images/tiger.svg"),
          );
          return img.buffer;
        },
        // dummy png
        toPng: async () => {
          const img = await fs.readFile(
            path.join(fixturesDir, "images/img.png"),
          );
          return img.buffer;
        },
      },
    }).process(`svg ![tiger](image.svg) test`);
    const media = listMedia(file.value);
    expect(media.some((n) => n.endsWith(".svg"))).toBe(true);
    expect(media.some((n) => n.endsWith(".png"))).toBe(true);
  });

  it("image with data uri", async () => {
    const md = await fs.readFile(path.join(fixturesDir, "image-data-uri.md"));
    const file = await processor({ image: true }).process(md);
    const xml = readXml(file.value, "word/document.xml");
    expect(xml).toContain("<a:blip ");
  });

  it("lengths with units", async () => {
    const md = "a\n\n|a|b|\n|-|-|\n|c|d|";
    const file = await processor({
      size: { width: "148mm", height: "21cm" },
      margin: {
        top: "25mm",
        left: "1in",
        bottom: "36pt",
        right: "0.5in",
        header: "10mm",
        footer: "10mm",
        gutter: "5mm",
      },
      styles: {
        default: {
          document: { paragraph: { spacing: { after: toTwip("12pt") } } },
        },
      },
    }).process(md);
    const expected = await processor({
      size: { width: 8391, height: 11906 },
      margin: {
        top: 1417,
        left: 1440,
        bottom: 720,
        right: 720,
        header: 567,
        footer: 567,
        gutter: 283,
      },
      styles: {
        default: {
          document: { paragraph: { spacing: { after: 240 } } },
        },
      },
    }).process(md);
    for (const name of ["word/document.xml", "word/styles.xml"]) {
      expect(readXml(file.value, name)).toBe(readXml(expected.value, name));
    }
  });

  it("no room on the page", async () => {
    for (const options of [
      { size: { width: 2000 } },
      { margin: { top: 9000, bottom: 9000 } },
    ]) {
      await expect(processor(options).process("a")).rejects.toThrow(
        "Margins leave no room on the page.",
      );
    }
  });

  it("table with no room for indents", async () => {
    const options = { size: { width: 4596 } };
    const file = await processor(options).process("> > |a|b|\n> > |-|-|");
    const withoutIndents = await processor(options).process("|a|b|\n|-|-|");
    expect(readXml(file.value, "word/document.xml")).toBe(
      readXml(withoutIndents.value, "word/document.xml"),
    );
  });

  describe("images fit in the text area of the page", () => {
    const svg = (width: number, height: number) =>
      new TextEncoder().encode(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"/>`,
      ).buffer;
    const image: DocxOptions["image"] = {
      load: async (url) => {
        const [w, h] = url.replace(".svg", "").split("x").map(Number);
        return svg(w!, h!);
      },
      toPng: async () => {
        const img = await fs.readFile(path.join(fixturesDir, "images/img.png"));
        return img.buffer;
      },
    };
    const extents = async (md: string, options: DocxOptions = {}) => {
      const file = await processor({ image, ...options }).process(md);
      return readExtents(file.value as Uint8Array);
    };

    it("portrait", async () => {
      expect(
        await extents(
          "![](3000x300.svg) ![](500x5000.svg)\n\n|![](3000x300.svg) ![](500x5000.svg)|\n|-|",
        ),
      ).toEqual([
        [602, 60],
        [93, 931],
        [587, 59],
        [93, 931],
      ]);
    });

    it("landscape", async () => {
      expect(
        await extents(
          "![](3000x300.svg) ![](500x5000.svg)\n\n|![](3000x300.svg) ![](500x5000.svg)|\n|-|",
          { orientation: "landscape" },
        ),
      ).toEqual([
        [931, 93],
        [60, 602],
        [916, 92],
        [60, 602],
      ]);
    });

    it("vertical", async () => {
      expect(
        await extents(
          "![](3000x300.svg) ![](500x5000.svg)\n\n|![](3000x300.svg) ![](500x5000.svg)|\n|-|",
          { direction: "vertical" },
        ),
      ).toEqual([
        [602, 60],
        [93, 931],
        [602, 60],
        [92, 916],
      ]);
    });

    it("vertical landscape", async () => {
      expect(
        await extents(
          "![](3000x300.svg) ![](500x5000.svg)\n\n|![](3000x300.svg) ![](500x5000.svg)|\n|-|",
          { direction: "vertical", orientation: "landscape" },
        ),
      ).toEqual([
        [931, 93],
        [60, 602],
        [931, 93],
        [59, 587],
      ]);
    });

    it("page size", async () => {
      expect(
        await extents(
          "![](3000x300.svg) ![](500x5000.svg)\n\n|![](3000x300.svg) ![](500x5000.svg)|\n|-|",
          { size: { width: "148mm", height: "210mm" } },
        ),
      ).toEqual([
        [367, 37],
        [60, 602],
        [353, 35],
        [60, 602],
      ]);
    });

    it("landscape page size", async () => {
      expect(
        await extents(
          "![](3000x300.svg) ![](500x5000.svg)\n\n|![](3000x300.svg) ![](500x5000.svg)|\n|-|",
          {
            size: { width: "148mm", height: "210mm" },
            orientation: "landscape",
          },
        ),
      ).toEqual([
        [602, 60],
        [37, 367],
        [587, 59],
        [37, 367],
      ]);
    });

    it("table cell", async () => {
      expect(
        await extents("|a|b|c|d|\n|-|-|-|-|\n|![](3000x300.svg)|x|y|z|"),
      ).toEqual([[136, 14]]);
    });

    it("list and blockquote", async () => {
      expect(
        await extents(
          "- a\n  - b\n    - ![](3000x300.svg)\n\n> ![](3000x300.svg)",
        ),
      ).toEqual([
        [458, 46],
        [506, 51],
      ]);
    });

    it("no room for indents", async () => {
      const options = { size: { width: 4596 } };
      const [withoutIndents] = await extents("![](300x300.svg)", options);
      expect(
        await extents(
          "> > ![](300x300.svg)\n\n- a\n  - b\n    - c\n      - d\n        - ![](300x300.svg)",
          options,
        ),
      ).toEqual([withoutIndents, withoutIndents]);
    });

    it("no room for cell margins", async () => {
      // As wide as the column of the table
      expect(
        await extents(
          "|![](300x300.svg)|b|c|d|e|f|g|h|i|j|\n|-|-|-|-|-|-|-|-|-|-|",
          { size: { width: 4596 } },
        ),
      ).toEqual([[11, 11]]);
    });

    it("html", async () => {
      const png = await fs.readFile(path.join(fixturesDir, "images/img.png"));
      expect(
        await extents(
          `<img src="data:image/png;base64,${png.toString("base64")}" width="1200">`,
          { size: { width: 7033 } },
        ),
      ).toEqual([[277, 231]]);
    });
  });

  it("image in html", async () => {
    const file = await processor({
      image: { load: dummyImage },
    }).process(`<img src="foo.png">`);
    const xml = readXml(file.value, "word/document.xml");
    expect(xml).toContain("<a:blip ");
  });

  it("image loaded as Uint8Array", async () => {
    const img = await fs.readFile(path.join(fixturesDir, "images/img.png"));
    // A view with other bytes around, like Node.js Buffer in a shared pool
    const pool = new Uint8Array(img.byteLength + 20);
    pool.set(img, 10);
    const file = await processor({
      image: { load: async () => pool.subarray(10, 10 + img.byteLength) },
    }).process(`![a](foo.png)`);
    const xml = readXml(file.value, "word/document.xml");
    expect(xml).toContain("<a:blip ");
  });

  it("image loaded relative to the file", async () => {
    const loaded: string[] = [];
    const p = processor({
      image: {
        load: async (url, file) => {
          const resolved = path.resolve(file.dirname!, url);
          loaded.push(resolved);
          return fs.readFile(path.join(fixturesDir, "images/img.png"));
        },
      },
    });
    await p.process({ path: "/a/doc.md", value: "![](img.png)" });
    await p.process({ path: "/b/doc.md", value: "![](img.png)" });
    expect(loaded).toEqual(["/a/img.png", "/b/img.png"]);
  });

  describe("image not supported by Word", () => {
    // VP8X header of WebP
    const webp = Buffer.alloc(30);
    webp.write("RIFF", 0, "latin1");
    webp.writeUInt32LE(22, 4);
    webp.write("WEBPVP8X", 8, "latin1");
    webp.writeUInt32LE(10, 16);
    webp.writeUIntLE(120 - 1, 24, 3);
    webp.writeUIntLE(100 - 1, 27, 3);

    it("converted with toPng", async () => {
      const converted: { width: number; height: number }[] = [];
      const file = await processor({
        image: {
          load: async () => webp.buffer,
          toPng: async ({ width, height }) => {
            converted.push({ width, height });
            const img = await fs.readFile(
              path.join(fixturesDir, "images/img.png"),
            );
            return img.buffer;
          },
        },
      }).process(`![a](image.webp)`);
      expect(converted).toEqual([{ width: 120, height: 100 }]);
      const media = listMedia(file.value);
      expect(media).toHaveLength(1);
      expect(media[0]).toMatch(/\.png$/);
    });

    it("not embedded without toPng", async () => {
      const file = await processor({
        image: { load: async () => webp.buffer },
      }).process(`![a](image.webp)`);
      const xml = readXml(file.value, "word/document.xml");
      expect(xml).not.toContain("<a:blip ");
      expect(file.messages.map(String)).toEqual([
        "1:1-1:17: toPng option is required to embed webp: image.webp",
      ]);
    });
  });

  it("image with invalid data", async () => {
    const file = await processor({
      image: {
        load: async () =>
          new TextEncoder().encode("<html>Not Found</html>").buffer,
      },
    }).process(`![a](foo.png)`);
    const xml = readXml(file.value, "word/document.xml");
    expect(xml).not.toContain("<a:blip ");
    expect(file.messages.map((m) => m.reason)).toEqual([
      expect.stringContaining("Failed to detect image type: foo.png"),
    ]);
  });

  it("image resolved by plugins takes precedence", async () => {
    const svg = await fs.readFile(path.join(fixturesDir, "images/tiger.svg"));
    const png = await fs.readFile(path.join(fixturesDir, "images/img.png"));
    const file = await processor({
      image: { load: dummyImage },
      plugins: [
        async ({ images }) => {
          images.set("foo.png", {
            type: "svg",
            width: 10,
            height: 10,
            data: svg.buffer,
            fallback: png.buffer,
          });
          return {};
        },
      ],
    }).process(`![a](foo.png)`);
    const media = listMedia(file.value);
    expect(media.some((n) => n.endsWith(".svg"))).toBe(true);
  });

  it("image set by async plugins takes precedence", async () => {
    const svg = await fs.readFile(path.join(fixturesDir, "images/tiger.svg"));
    const png = await fs.readFile(path.join(fixturesDir, "images/img.png"));
    const file = await processor({
      image: {
        load: async (url) => {
          await new Promise((r) => setTimeout(r, 10));
          return dummyImage(url);
        },
      },
      plugins: [
        async ({ images }) => {
          await Promise.resolve();
          images.set("foo.png", {
            type: "svg",
            width: 10,
            height: 10,
            data: svg.buffer,
            fallback: png.buffer,
          });
          return {};
        },
      ],
    }).process(`![a](foo.png)`);
    const media = listMedia(file.value);
    expect(media.some((n) => n.endsWith(".svg"))).toBe(true);
  });

  it("image loaded once in a document", async () => {
    let count = 0;
    const p = processor({
      image: {
        load: async (url) => {
          count++;
          return dummyImage(url);
        },
      },
    });
    await p.process(`![a](foo.png) ![b](foo.png)`);
    expect(count).toBe(1);
  });

  it("image failed to load", async () => {
    const file = await processor({
      image: {
        load: async () => {
          throw new Error("404");
        },
      },
    }).process("a ![image](missing.png) b");
    expect(file.messages.map(String)).toEqual([
      "1:3-1:24: Failed to load image: missing.png Error: 404",
    ]);
  });

  it("nodes not supported without plugins", async () => {
    // reported at each node
    const file = await processor().process(
      "---\na: 1\n---\n\n```js\na\n```\n\n```js\nb\n```",
    );
    expect(file.messages.map(String)).toEqual([
      "1:1-3:4: yaml node is not supported without plugins.",
      "5:1-7:4: code node is not supported without plugins, falling back to text.",
      "9:1-11:4: code node is not supported without plugins, falling back to text.",
    ]);
    expect(new Set(file.messages.map((m) => m.source))).toEqual(
      new Set(["remark-docx"]),
    );

    // also when plugins leave the node to the next ones
    const left = await processor({
      plugins: [async () => ({ yaml: () => null })],
    }).process("---\na: 1\n---");
    expect(left.messages.map(String)).toEqual([
      "1:1-3:4: yaml node is not supported without plugins.",
    ]);
  });

  it("document options changed by plugins in their order", async () => {
    const file = await processor({
      title: "a",
      plugins: [
        async () => ({ $document: (o) => ({ ...o, title: o.title + "b" }) }),
        async () => ({}),
        async () => ({ $document: (o) => ({ ...o, title: o.title + "c" }) }),
      ],
    }).process("content");
    expect(readXml(file.value, "docProps/core.xml")).toContain(
      "<dc:title>abc</dc:title>",
    );
  });

  it("html not converted as is", async () => {
    // reported at the html, without the markdown around it
    const file = await processor().process(
      "a <b>x</b> <table><tr><td>y</td></tr></table> b",
    );
    expect(file.messages.map((m) => m.place)).toEqual([
      {
        start: { line: 1, column: 3, offset: 2 },
        end: { line: 1, column: 46, offset: 45 },
      },
    ]);
  });

  it("image disabled by default", async () => {
    const file = await processor().process({
      path: path.join(fixturesDir, "dummy.md"),
      value: `![a](images/img.png)`,
    });
    const xml = readXml(file.value, "word/document.xml");
    expect(xml).not.toContain("<a:blip ");
  });

  it("list bullet", async () => {
    const md = await fs.readFile(path.join(fixturesDir, "list-bullet.md"));
    const file = await processor().process(md);
    for await (const xml of readDocx(file.value)) {
      expect(xml).toMatchSnapshot();
    }
  });

  it("list ordered", async () => {
    const md = await fs.readFile(path.join(fixturesDir, "list-ordered.md"));
    const file = await processor().process(md);
    for await (const xml of readDocx(file.value)) {
      expect(xml).toMatchSnapshot();
    }
  });

  it("list ordered start", async () => {
    const md = await fs.readFile(
      path.join(fixturesDir, "list-ordered-start.md"),
    );
    const file = await processor().process(md);
    for await (const xml of readDocx(file.value)) {
      expect(xml).toMatchSnapshot();
    }
  });

  it("list spread", async () => {
    const md = await fs.readFile(path.join(fixturesDir, "list-spread.md"));
    const file = await processor().process(md);
    for await (const xml of readDocx(file.value)) {
      expect(xml).toMatchSnapshot();
    }
  });

  it("list task", async () => {
    const md = await fs.readFile(path.join(fixturesDir, "list-task.md"));
    const file = await processor().process(md);
    for await (const xml of readDocx(file.value)) {
      expect(xml).toMatchSnapshot();
    }
  });

  it("list multiple blocks", async () => {
    const md = await fs.readFile(
      path.join(fixturesDir, "list-multiple-blocks.md"),
    );
    const file = await processor({
      plugins: [
        async () => ({ code: ({ lang }) => (lang === "none" ? [] : null) }),
      ],
    }).process(md);
    for await (const xml of readDocx(file.value)) {
      expect(xml).toMatchSnapshot();
    }
  });

  describe("code to image", () => {
    const svg = new TextEncoder().encode(
      `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="20"/>`,
    );
    const png = () => fs.readFile(path.join(fixturesDir, "images/img.png"));
    const toPng = async () => (await png()).buffer;

    it("renders code in the language as svg with png fallback", async () => {
      const rendered: string[] = [];
      const file = await processor({
        image: { toPng },
        plugins: [
          codeToImagePlugin({
            render: ({ lang, value }) => {
              if (lang !== "diagram") return null;
              rendered.push(value);
              return svg;
            },
          }),
        ],
      }).process(
        "```diagram\na -> b\n```\n\n```diagram\na -> b\n```\n\n```js\nconst a = 1;\n```",
      );
      const xml = readXml(file.value as Uint8Array, "word/document.xml");
      const media = listMedia(file.value as Uint8Array);
      // Same code is rendered once
      expect(rendered).toEqual(["a -> b"]);
      expect(xml.match(/<a:blip /g)).toHaveLength(2);
      expect(xml).not.toContain("a -&gt; b");
      expect(xml).toContain("const a = 1;");
      expect(media.some((n) => n.endsWith(".svg"))).toBe(true);
      expect(media.some((n) => n.endsWith(".png"))).toBe(true);
      expect(readExtents(file.value as Uint8Array)).toEqual([
        [40, 20],
        [40, 20],
      ]);
    });

    it("embeds png without toPng", async () => {
      const buf = await png();
      const file = await processor({
        plugins: [
          codeToImagePlugin({
            // A view of a larger buffer, like Buffer of Node.js
            render: () => Buffer.concat([Buffer.alloc(8), buf]).subarray(8),
          }),
        ],
      }).process("```diagram\na\n```");
      const xml = readXml(file.value as Uint8Array, "word/document.xml");
      const media = listMedia(file.value as Uint8Array);
      expect(xml).toContain("<a:blip ");
      expect(media).toHaveLength(1);
      expect(media[0]).toMatch(/\.png$/);
    });

    it("falls back to code if it can't be embedded", async () => {
      for (const render of [
        // svg without toPng
        () => svg,
        () => {
          throw new Error("syntax error");
        },
        () => new TextEncoder().encode("not an image"),
      ]) {
        const file = await processor({
          plugins: [codeToImagePlugin({ render })],
        }).process("```diagram\na -> b\n```");
        const xml = readXml(file.value as Uint8Array, "word/document.xml");
        expect(xml).not.toContain("<a:blip ");
        expect(xml).toContain("a -&gt; b");
        // the failure, and the code falling back to text
        expect(file.messages).toHaveLength(2);
      }
    });

    it("leaves code to the next plugins", async () => {
      const file = await processor({
        image: { toPng },
        plugins: [
          codeToImagePlugin({
            render: ({ lang }) => (lang === "a" ? svg : null),
          }),
          codeToImagePlugin({
            render: async ({ lang }) => (lang === "b" ? png() : null),
          }),
          shikiPlugin({ theme: "dark-plus" }),
        ],
      }).process("```a\nx\n```\n\n```b\nx\n```\n\n```js\nx\n```");
      const xml = readXml(file.value as Uint8Array, "word/document.xml");
      expect(xml.match(/<a:blip /g)).toHaveLength(2);
      // Only the code in "a" is svg, though the code in "b" is the same
      expect(xml.match(/<asvg:svgBlip /g)).toHaveLength(1);
      // Highlighted by shiki
      expect(xml).toContain("<w:color ");
    });
  });

  it("mermaid", async () => {
    const md = await fs.readFile(path.join(fixturesDir, "mermaid.md"));
    const file = await processor({
      image: {
        toPng: async () =>
          (await fs.readFile(path.join(fixturesDir, "images/img.png"))).buffer,
      },
      plugins: [mermaidPlugin()],
    }).process(md);
    for await (const xml of readDocx(file.value)) {
      expect(xml).toMatchSnapshot();
    }
  });

  it("directive", async () => {
    const md = await fs.readFile(path.join(fixturesDir, "directive.md"));
    // Not what the directives mean, but every way a plugin builds each kind of them
    const plugin: RemarkDocxPlugin = async () => ({
      textDirective: (node, ctx) =>
        node.name === "comment"
          ? ctx.render(node.children)
          : node.name === "ins"
            ? new TextRun({ text: "inserted", highlight: "yellow" })
            : node.name === "del"
              ? []
              : null,
      leafDirective: (node, ctx) =>
        node.name === "references"
          ? null
          : new Paragraph({
              children: ctx.render(node.children) as ParagraphChild[],
            }),
      containerDirective: (node, ctx) => ctx.render(node.children),
      $document: (options) => ({ ...options, title: "directive" }),
    });
    const file = await processor({ plugins: [plugin] })
      .use(directive)
      .process(md);
    for await (const xml of readDocx(file.value)) {
      expect(xml).toMatchSnapshot();
    }
  });

  it("code", async () => {
    const md = await fs.readFile(path.join(fixturesDir, "code.md"));
    const plugins = [shikiPlugin({ theme: "dark-plus" })];
    const file = await processor({ plugins }).process(md);
    // a language shiki doesn't know falls back to text, reported every time
    const unknown = [
      "64:1-66:4: ShikiError: Language `unknown` is not included in this bundle. You may want to load it from external source.",
      "64:1-66:4: code node is not supported without plugins, falling back to text.",
    ];
    expect(file.messages.map(String)).toEqual(unknown);
    expect(
      (await processor({ plugins }).process(md)).messages.map(String),
    ).toEqual(unknown);
    for await (const xml of readDocx(file.value)) {
      expect(xml).toMatchSnapshot();
    }
  });

  it("frontmatter", async () => {
    const md = await fs.readFile(path.join(fixturesDir, "frontmatter.md"));
    const file = await processor().process(md);
    for await (const xml of readDocx(file.value)) {
      expect(xml).toMatchSnapshot();
    }
  });

  it("math", async () => {
    const md = await fs.readFile(path.join(fixturesDir, "math.md"));
    const file = await processor().process(md);
    for await (const xml of readDocx(file.value)) {
      expect(xml).toMatchSnapshot();
    }
  });

  it("latex", async () => {
    const md = await fs.readFile(path.join(fixturesDir, "latex.md"));
    const file = await processor().process(md);
    for await (const xml of readDocx(file.value)) {
      expect(xml).toMatchSnapshot();
    }
  });

  it("math text", async () => {
    // https://github.com/inokawa/remark-docx/issues/210
    const md = [
      "$x^2 + 1$",
      "$\\frac{1}{2.50}$",
      "$x_{01}$",
      "$e^{+3}$",
      "$a < b$",
      "$a \\& b$",
      "$\\text{if } x$",
      "$\\infty \\mathrm{d}x \\mathbb{R} \\%$",
    ].join("\n\n");
    const file = await processor().process(md);
    const xml = readXml(file.value as Uint8Array, "word/document.xml");
    const texts = [...xml.matchAll(/<m:t[^>]*>([^<]*)<\/m:t>/g)].map(
      (m) => m[1],
    );
    expect(texts).toEqual(
      expect.arrayContaining([
        "+1",
        "2.50",
        "01",
        "+3",
        "a&lt;b",
        "&amp;",
        "if ",
      ]),
    );
    expect(xml).not.toContain('m:val="undefined"');
  });

  it("math fallback", async () => {
    const md = [
      "inline $\\newcommand{\\R}{\\mathbb{R}}\\R$ math",
      "$$\n\\frac{a}\n\\undefinedcommand\n$$",
    ].join("\n\n");
    const file = await processor().process(md);
    const xml = readXml(file.value as Uint8Array, "word/document.xml");
    expect(xml).not.toContain("<m:oMath");
    expect(xml).toContain("\\newcommand{\\R}{\\mathbb{R}}\\R");
    expect(xml).toContain("\\frac{a}");
    expect(xml).toContain("\\undefinedcommand");
    expect(file.messages.map((m) => String(m).split("\n")[0])).toEqual([
      "1:8-1:39: Failed to convert LaTeX to a Word equation, falling back to text.",
      "3:1-6:3: Failed to convert LaTeX to a Word equation, falling back to text.",
    ]);
  });

  it("html", async () => {
    const md = await fs.readFile(path.join(fixturesDir, "html.md"));
    const file = await processor({
      image: { load: dummyImage },
    }).process(md);
    for await (const xml of readDocx(file.value)) {
      expect(xml).toMatchSnapshot();
    }
  });
});
