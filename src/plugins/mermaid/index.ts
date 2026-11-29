import { render } from "pele";
import type { RemarkDocxPlugin } from "../../types";
import { codeToImagePlugin } from "../code-to-image";

/**
 * A plugin to render Mermaid inside "code" nodes with "mermaid" language as SVG images, with [pele](https://github.com/obsidianmd/pele).
 */
export const mermaidPlugin = (): RemarkDocxPlugin =>
  codeToImagePlugin({
    render: ({ lang, value }) => {
      if (lang !== "mermaid") return null;
      let svg = render(value).svg;
      // Renderers of SVG in Word and of `toPng` may not read custom properties.
      // They are in tags, so leave texts as they are, which may contain the same characters.
      const tags = /<[^<>]*>/g;
      const properties = new Map(
        Array.from(
          svg
            .match(tags)!
            .join("")
            .matchAll(/(--[\w-]+):([^;"]+)/g),
          (m) => [m[1]!, m[2]!],
        ),
      );
      for (let prev = ""; prev !== svg;) {
        prev = svg;
        svg = svg.replace(tags, (tag) =>
          tag.replace(
            /var\((--[\w-]+)(?:,([^()]*))?\)/g,
            (m, name: string, fallback?: string) =>
              properties.get(name) ?? fallback ?? m,
          ),
        );
      }
      return new TextEncoder().encode(svg);
    },
  });
