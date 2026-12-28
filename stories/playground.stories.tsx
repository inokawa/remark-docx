import React, { useEffect, useMemo, useRef, useState } from "react";
import type { StoryObj } from "@storybook/react-vite";
import { unified } from "unified";
import markdown from "remark-parse";
import gfm from "remark-gfm";
import math from "remark-math";
import directive from "remark-directive";
import {
  sectionMarginDefaults,
  sectionPageSizeDefaults,
  universalMeasureToTwips,
} from "docx";
import docx, { browserToPng, type DocxOptions } from "../src";
import { shikiPlugin } from "../src/plugins/shiki";
import { mermaidPlugin } from "../src/plugins/mermaid";
import { directiveOptions, directivePlugins } from "./directive";
// @ts-expect-error no type definition
import readmeMd from "../README.md?raw";
// @ts-expect-error no type definition
import coverMd from "../fixtures/cover.md?raw";
// @ts-expect-error no type definition
import footnotesMd from "../fixtures/footnotes.md?raw";
// @ts-expect-error no type definition
import codeTs from "../src/mdast-util-to-docx.ts?raw";
// @ts-expect-error no type definition
import latexMd from "../fixtures/latex.md?raw";
// @ts-expect-error no type definition
import mermaidMd from "../fixtures/mermaid.md?raw";
// @ts-expect-error no type definition
import directiveMd from "../fixtures/directive.md?raw";
import { saveAs } from "file-saver";
import { renderAsync } from "docx-preview";
import debounce from "lodash.debounce";

const plugins = [mermaidPlugin(), shikiPlugin({ theme: "everforest-dark" })];

const toDocx = async (
  text: string,
  options: DocxOptions,
  directives?: boolean,
) => {
  const file = await unified()
    .use(markdown)
    .use(gfm)
    .use(math)
    .use(directives ? [directive] : [])
    .use(docx, {
      ...options,
      image: { toPng: browserToPng },
      plugins: directives ? [...plugins, ...directivePlugins] : plugins,
    })
    .process(text);
  for (const message of file.messages) {
    console.warn(String(message));
  }
  return file.value;
};

const PAPERS = {
  A3: { width: 16838, height: 23811 },
  A4: { width: 11906, height: 16838 },
  A5: { width: 8391, height: 11906 },
  B5: { width: 10319, height: 14571 },
  Letter: { width: 12240, height: 15840 },
  Legal: { width: 12240, height: 20160 },
};

const MARGINS = {
  top: sectionMarginDefaults.TOP,
  bottom: sectionMarginDefaults.BOTTOM,
  left: sectionMarginDefaults.LEFT,
  right: sectionMarginDefaults.RIGHT,
};

const PROPERTIES = [
  "title",
  "subject",
  "creator",
  "keywords",
  "description",
] as const;

const TWIP_PER_MM = 1440 / 25.4;

export default {
  title: "Playground",
};

// Only page options which docx-preview can render, and document properties and settings for download
const Controls = ({
  value: o,
  onChange,
  className,
}: {
  value: DocxOptions;
  onChange: (o: DocxOptions) => void;
  className: string;
}) => {
  const width = o.size?.width ?? sectionPageSizeDefaults.WIDTH;
  const height = o.size?.height ?? sectionPageSizeDefaults.HEIGHT;
  return (
    <div
      className={className}
      style={{
        display: "grid",
        gridTemplateColumns: "auto 6em",
        alignContent: "start",
        gap: 4,
        padding: 4,
        overflowY: "auto",
      }}
    >
      {PROPERTIES.map((k) => (
        <React.Fragment key={k}>
          <label>{k}</label>
          <input
            value={o[k] ?? ""}
            onChange={(e) =>
              onChange({ ...o, [k]: e.target.value || undefined })
            }
          />
        </React.Fragment>
      ))}
      <div style={{ gridColumn: "span 2", height: 12 }} />
      <label>paper</label>
      <select
        value={
          Object.entries(PAPERS).find(
            ([, p]) => p.width === width && p.height === height,
          )?.[0]
        }
        onChange={(e) =>
          onChange({
            ...o,
            size: PAPERS[e.target.value as keyof typeof PAPERS],
          })
        }
      >
        {Object.keys(PAPERS).map((k) => (
          <option key={k}>{k}</option>
        ))}
      </select>
      <label>orientation</label>
      <select
        value={o.orientation ?? "portrait"}
        onChange={(e) =>
          onChange({
            ...o,
            orientation: e.target.value as DocxOptions["orientation"],
          })
        }
      >
        <option>portrait</option>
        <option>landscape</option>
      </select>
      <label style={{ gridColumn: "span 2" }}>margin (mm)</label>
      {(Object.keys(MARGINS) as (keyof typeof MARGINS)[]).map((k) => (
        <React.Fragment key={k}>
          <label style={{ paddingLeft: "1em" }}>{k}</label>
          <input
            type="number"
            min={0}
            value={Math.round(
              universalMeasureToTwips(o.margin?.[k] ?? MARGINS[k]) /
                TWIP_PER_MM,
            )}
            onChange={(e) =>
              onChange({
                ...o,
                margin: {
                  ...o.margin,
                  [k]: `${e.target.valueAsNumber || 0}mm`,
                },
              })
            }
          />
        </React.Fragment>
      ))}
      <label>spacing (pt)</label>
      <input
        type="number"
        min={0}
        value={universalMeasureToTwips(o.spacing ?? 160) / 20}
        onChange={(e) =>
          onChange({ ...o, spacing: `${e.target.valueAsNumber || 0}pt` })
        }
      />
      <label>direction</label>
      <select
        value={o.direction ?? "ltr"}
        onChange={(e) =>
          onChange({
            ...o,
            direction: e.target.value as DocxOptions["direction"],
          })
        }
      >
        <option>ltr</option>
        <option>rtl</option>
      </select>
      <label>thematicBreak</label>
      <select
        value={o.thematicBreak ?? "page"}
        onChange={(e) =>
          onChange({
            ...o,
            thematicBreak: e.target.value as DocxOptions["thematicBreak"],
          })
        }
      >
        <option>page</option>
        <option>line</option>
      </select>
      <label>footnotes</label>
      <select
        value={o.footnotes ?? "footnote"}
        onChange={(e) =>
          onChange({
            ...o,
            footnotes: e.target.value as DocxOptions["footnotes"],
          })
        }
      >
        <option>footnote</option>
        <option>endnote</option>
      </select>
      <label>cover</label>
      <input
        type="checkbox"
        checked={!!o.cover}
        onChange={(e) => onChange({ ...o, cover: e.target.checked })}
      />
      <label>toc</label>
      <input
        type="checkbox"
        checked={!!o.toc}
        onChange={(e) => onChange({ ...o, toc: e.target.checked })}
      />
      <label>
        <input
          type="checkbox"
          checked={!!o.background}
          onChange={(e) =>
            onChange({
              ...o,
              background: e.target.checked ? { color: "ffffff" } : undefined,
            })
          }
        />
        background
      </label>
      <input
        type="color"
        disabled={!o.background}
        value={`#${o.background?.color ?? "ffffff"}`}
        onChange={(e) =>
          onChange({ ...o, background: { color: e.target.value.slice(1) } })
        }
      />
      <label>protection</label>
      <select
        value={o.protection?.type ?? ""}
        onChange={(e) =>
          onChange({
            ...o,
            protection: e.target.value
              ? {
                  type: e.target.value as NonNullable<
                    DocxOptions["protection"]
                  >["type"],
                }
              : undefined,
          })
        }
      >
        <option value="">(none)</option>
        <option>readOnly</option>
        <option>comments</option>
        <option>trackedChanges</option>
      </select>
    </div>
  );
};

const Component = ({
  text: initialText,
  options: initialOptions,
  directives,
}: {
  text: string;
  options?: DocxOptions;
  directives?: boolean;
}) => {
  const [text, setText] = useState(initialText);
  const [options, setOptions] = useState<DocxOptions>({
    title: "example",
    ...initialOptions,
  });
  const [pane, setPane] = useState("preview");
  const previewRef = useRef<HTMLDivElement>(null);

  const render = useMemo(
    () =>
      debounce(async (text: string, options: DocxOptions) => {
        const el = previewRef.current;
        if (!el) return;
        const buffer = await toDocx(text, options, directives);
        // Blob URLs of images are never revoked by docx-preview
        await renderAsync(buffer, el, undefined, {
          useBase64URL: true,
          renderComments: true,
          renderChanges: true,
        });
        // Measure the natural width without zoom. It's synchronous so it won't flicker.
        // scrollWidth can't be used because docx-preview centers pages and they overflow on both sides.
        el.style.removeProperty("--width");
        el.style.setProperty("--width", `${el.offsetWidth}px`);
      }, 1000),
    [],
  );
  useEffect(() => {
    render(text, options);
  }, [text, options]);
  useEffect(() => {
    // Render immediately on mount
    render.flush();
  }, []);

  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        fontSize: "10.5pt",
      }}
    >
      <style>{`
        @media (max-width: 768px) {
          .pane:not(.active) { position: absolute; inset: 0; visibility: hidden; }
          .download { display: none; }
        }
        @media (min-width: 769px) {
          .pane-select { display: none; }
        }
      `}</style>
      <div>
        <select
          className="pane-select"
          value={pane}
          onChange={(e) => setPane(e.target.value)}
        >
          <option>markdown</option>
          <option>preview</option>
          <option>options</option>
        </select>{" "}
        <button
          className="download"
          disabled={!options.title}
          onClick={async () => {
            const buffer = await toDocx(text, options, directives);
            saveAs(new Blob([buffer as BlobPart]), `${options.title}.docx`);
          }}
        >
          {"download docx"}
        </button>{" "}
        <span>Live preview may be different from the real Word rendering</span>
      </div>
      <div
        style={{ flex: 1, display: "flex", minHeight: 0, position: "relative" }}
      >
        <textarea
          className={pane === "markdown" ? "pane active" : "pane"}
          style={{ flex: 1, minWidth: 0, resize: "none" }}
          defaultValue={initialText}
          onChange={(e) => setText(e.target.value)}
        />
        <div
          className={pane === "preview" ? "pane active" : "pane"}
          style={{
            flex: 1,
            minWidth: 0,
            overflow: "auto",
            containerType: "inline-size",
          }}
        >
          <div
            ref={previewRef}
            style={{
              width: "fit-content",
              minWidth: "100%",
              // Shrink pages to fit the width of the container
              zoom: "min(1, calc(100cqw / var(--width)))",
            }}
          />
        </div>
        <Controls
          className={pane === "options" ? "pane active" : "pane"}
          value={options}
          onChange={setOptions}
        />
      </div>
    </div>
  );
};

export const Readme: StoryObj = {
  render: () => <Component text={readmeMd} />,
};

export const Directive: StoryObj = {
  render: () => (
    <Component text={directiveMd} options={directiveOptions} directives />
  ),
};

export const Cover: StoryObj = {
  render: () => <Component text={coverMd} />,
};

export const Footnotes: StoryObj = {
  render: () => <Component text={footnotesMd} />,
};

export const Code: StoryObj = {
  render: () => <Component text={"```ts\n" + codeTs + "\n```"} />,
};

export const Latex: StoryObj = {
  render: () => <Component text={latexMd} />,
};

export const Mermaid: StoryObj = {
  render: () => <Component text={mermaidMd} />,
};
