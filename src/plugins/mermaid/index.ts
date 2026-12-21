import { render } from "pele";
import type { RemarkDocxPlugin } from "../../mdast-util-to-docx.js";
import { codeToImagePlugin } from "../code-to-image/index.js";

/**
 * A plugin to render Mermaid inside "code" nodes with "mermaid" language as SVG images, with [pele](https://github.com/obsidianmd/pele).
 */
export const mermaidPlugin = (): RemarkDocxPlugin =>
  codeToImagePlugin({
    render: ({ lang, value }) => {
      if (lang !== "mermaid") return null;
      const svg = render(value).svg;
      // Renderers of SVG in Word and of `toPng` may not read custom properties.
      const properties = new Map<string, string>();
      const substitute = (text: string) =>
        text.replace(
          /var\((--[\w-]+)(?:,([^()]*))?\)/g,
          (m, name: string, fallback?: string) =>
            properties.get(name) ?? fallback ?? m,
        );
      // They are declared in style attributes, whereas other attributes may have texts of the diagram.
      // Values refer only to the properties before them, so they can't refer to themselves.
      for (const [, style] of svg.matchAll(/\sstyle="([^"]*)"/g)) {
        for (const [, name, value] of style!.matchAll(/(--[\w-]+):([^;]*)/g)) {
          properties.set(name!, substitute(value!));
        }
      }
      // They are in tags, so leave texts as they are, which may contain the same characters.
      return new TextEncoder().encode(svg.replace(/<[^<>]*>/g, substitute));
    },
  });
