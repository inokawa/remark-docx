import React, { useCallback, useEffect, useRef, useState } from "react";
import type { StoryObj } from "@storybook/react-vite";
import { unified } from "unified";
import markdown from "remark-parse";
import gfm from "remark-gfm";
import math from "remark-math";
import docx, { browserToPng } from "../src";
import { shikiPlugin } from "../src/plugins/shiki";
import { mermaidPlugin } from "../src/plugins/mermaid";
// @ts-expect-error no type definition
import readmeMd from "../README.md?raw";
// @ts-expect-error no type definition
import footnotesMd from "../fixtures/footnotes.md?raw";
// @ts-expect-error no type definition
import codeTs from "../src/mdast-util-to-docx.ts?raw";
// @ts-expect-error no type definition
import latexMd from "../fixtures/latex.md?raw";
// @ts-expect-error no type definition
import mermaidMd from "../fixtures/mermaid.md?raw";
import { saveAs } from "file-saver";
import { renderAsync } from "docx-preview";
import debounce from "lodash.debounce";

const toDocxProcessor = unified()
  .use(markdown)
  .use(gfm)
  .use(math)
  .use(docx, {
    image: { toPng: browserToPng },
    plugins: [mermaidPlugin(), shikiPlugin({ theme: "everforest-dark" })],
  });

export default {
  title: "Playground",
};

const Component = ({ text }: { text: string }) => {
  const ref = useRef<HTMLTextAreaElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const onChange = async (v: string) => {
    const el = previewRef.current;
    if (!el) return;
    const buffer = (await toDocxProcessor.process(v)).value;
    // Blob URLs of images are never revoked by docx-preview
    await renderAsync(buffer, el, undefined, { useBase64URL: true });
    // Measure the natural width without zoom. It's synchronous so it won't flicker.
    // scrollWidth can't be used because docx-preview centers pages and they overflow on both sides.
    el.style.removeProperty("--width");
    el.style.setProperty("--width", `${el.offsetWidth}px`);
  };

  useEffect(() => {
    onChange(text);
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
      <div>
        <button
          onClick={async () => {
            if (!ref.current) return;
            const buffer = (await toDocxProcessor.process(ref.current.value))
              .value;
            saveAs(new Blob([buffer as BlobPart]), "example.docx");
          }}
        >
          {"download docx"}
        </button>{" "}
        <span>Live preview may be different from the real Word rendering</span>
      </div>
      <div style={{ flex: 1, display: "flex", minHeight: 0 }}>
        <textarea
          ref={ref}
          style={{ flex: 1, minWidth: 0, resize: "none" }}
          defaultValue={text}
          onChange={useCallback(
            debounce(
              (e: React.ChangeEvent<HTMLTextAreaElement>) =>
                onChange(e.target.value),
              2000,
            ),
            [],
          )}
        />
        <div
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
      </div>
    </div>
  );
};

export const Readme: StoryObj = {
  render: () => <Component text={readmeMd} />,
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

export const Html: StoryObj = {
  render: () => {
    const url = "https://en.wikipedia.org/w/rest.php/v1/page/HTML/html";
    const [html, setHtml] = useState("");
    useEffect(() => {
      (async () => {
        const res = await fetch(url);
        if (res.ok) {
          const h = await res.text();
          const dom = new DOMParser().parseFromString(h, "text/html");
          const serializer = new XMLSerializer();
          setHtml(
            [...dom.body.childNodes]
              .map((t) => serializer.serializeToString(t))
              .join("\n"),
          );
        } else {
          setHtml(`${res.status}: ${res.statusText}`);
        }
      })();
    }, []);
    return html ? (
      <Component
        text={`${url}

${html}`}
      />
    ) : (
      <div>loading...</div>
    );
  },
};
