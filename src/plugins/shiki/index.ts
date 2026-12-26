import type * as mdast from "mdast";
import {
  CODE_STYLE_ID,
  docxParagraph,
  docxTextRuns,
  LINE_ENDING,
  type RemarkDocxPlugin,
} from "../../mdast-util-to-docx.js";
import {
  createHighlighter,
  type BundledLanguage,
  type BundledTheme,
} from "shiki";
import { visit } from "unist-util-visit";
import type { FontStyle } from "shiki/textmate";

/**
 * Format to 6 disit hex. Alpha is blended onto base (6 digit hex) because docx doesn't support it.
 */
const formatHex = (str: string, base = "#ffffff"): string => {
  // #RGB
  if (str.length === 4) {
    const r = str[1]!;
    const g = str[2]!;
    const b = str[3]!;
    return str[0]! + r + r + g + g + b + b;
  }
  // #RRGGBBAA
  if (str.length === 9) {
    const alpha = parseInt(str.slice(7), 16) / 255;
    let res = "#";
    for (let i = 1; i < 7; i += 2) {
      const c = parseInt(str.slice(i, i + 2), 16);
      const b = parseInt(base.slice(i, i + 2), 16);
      res += Math.round(c * alpha + b * (1 - alpha))
        .toString(16)
        .padStart(2, "0");
    }
    return res;
  }
  return str;
};

/**
 * Shiki's language ids and aliases are lowercase, but fence info strings like "JSON" and "JavaScript" are common.
 */
const normalizeLang = (lang: string): string => lang.toLowerCase();

export interface ShikiPluginOptions {
  /**
   * https://shiki.style/themes
   */
  theme: BundledTheme;
}

/**
 * A plugin to render "code" nodes, with syntax highlighting powered by shiki.
 */
export const shikiPlugin = ({
  theme,
}: ShikiPluginOptions): RemarkDocxPlugin => {
  let highlighter: Awaited<ReturnType<typeof createHighlighter>> | undefined;

  return async ({ root, warn }) => {
    const langs = new Map<string, mdast.Code>();
    const failedLangs = new Set<string>();

    visit(root, "code", (node) => {
      if (node.lang) {
        langs.set(normalizeLang(node.lang), node);
      }
    });

    if (!highlighter) {
      highlighter = await createHighlighter({
        themes: [theme],
        langs: [],
      });
    }
    await Promise.all(
      Array.from(langs, async ([lang, node]) => {
        try {
          await highlighter!.loadLanguage(lang as BundledLanguage);
        } catch (e) {
          // falling back to plain code
          failedLangs.add(lang);
          warn(String(e), node);
        }
      }),
    );

    return {
      code: ({ value, lang: rawLang }, ctx) => {
        const lang = rawLang && normalizeLang(rawLang);
        if (!lang || failedLangs.has(lang)) {
          return null;
        }
        // Shiki doesn't split lines at CR alone
        const res = highlighter!.codeToTokens(
          value.replace(LINE_ENDING, "\n"),
          {
            lang: lang as BundledLanguage,
            theme,
          },
        );
        let { bg, fg } = res;
        if (bg) {
          bg = formatHex(bg);
        }
        if (fg) {
          fg = formatHex(fg, bg);
        }

        return res.tokens.map((r) => {
          return docxParagraph(
            {
              // Footnotes keep their text style
              style: ctx.inFootnote ? undefined : CODE_STYLE_ID,
              shading: {
                type: "clear",
                color: "auto",
                fill: bg,
              },
              children: r.flatMap(({ content, bgColor, color, fontStyle }) => {
                if (bgColor) {
                  bgColor = formatHex(bgColor, bg);
                }
                if (color) {
                  color = formatHex(color, bgColor ?? bg);
                }
                const style = fontStyle ?? 0;
                return docxTextRuns(content, {
                  color: color ?? fg,
                  shading: bgColor
                    ? {
                        type: "clear",
                        color: "auto",
                        fill: bgColor,
                      }
                    : undefined,
                  // false would be written and override the styles option
                  bold: !!(style & (2 satisfies FontStyle.Bold)) || undefined,
                  italics:
                    !!(style & (1 satisfies FontStyle.Italic)) || undefined,
                  underline:
                    style & (4 satisfies FontStyle.Underline)
                      ? { type: "single", color: fg }
                      : undefined,
                  strike:
                    !!(style & (8 satisfies FontStyle.Strikethrough)) ||
                    undefined,
                  // The value is source code, not natural language to check spelling
                  noProof: true,
                  verbatim: true,
                });
              }),
              // Code is written from left to right in any language
              bidirectional: false,
            },
            ctx,
          );
        });
      },
    };
  };
};
