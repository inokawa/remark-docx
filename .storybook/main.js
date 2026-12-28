import { globSync } from "node:fs";
import { mergeConfig } from "vite";

/** @type { import('@storybook/react-vite').StorybookConfig } */
export default {
  stories: ["../stories/**/*.mdx", "../stories/**/*.stories.@(js|jsx|ts|tsx)"],
  // The build redistributes fonts and code, so their licenses have to be included
  staticDirs: globSync(
    "node_modules/@docx-editor.dev/*/{LICENSE,THIRD_PARTY_NOTICES.md,licenses}",
  ).map((path) => ({
    from: `../${path}`,
    to: path.replace("node_modules", "/licenses"),
  })),
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
  viteFinal: async (config) => {
    return mergeConfig(config, {
      assetsInclude: ["**/*.md"],
    });
  },
};
