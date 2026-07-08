// source.config.ts
import {
  defineConfig,
  defineDocs
} from "fumadocs-mdx/config";

// src/lib/shiki-diff.ts
function lineText(node) {
  let out = "";
  for (const child of node.children) {
    if (child.type === "text") out += child.value;
    else if (child.type === "element") out += lineText(child);
  }
  return out;
}
function stripLeading(node, count) {
  let remaining = count;
  for (const child of node.children) {
    if (remaining === 0) break;
    if (child.type !== "element") continue;
    for (const grandchild of child.children) {
      if (remaining === 0) break;
      if (grandchild.type !== "text") continue;
      const t = grandchild;
      const take = Math.min(remaining, t.value.length);
      t.value = t.value.slice(take);
      remaining -= take;
    }
  }
}
function transformerDiff() {
  return {
    name: "nub:diff",
    line(node) {
      if (this.options.lang !== "diff") return;
      const text = lineText(node);
      const marker = text[0];
      if (marker !== "+" && marker !== "-") return;
      node.properties["data-diff"] = marker === "+" ? "add" : "remove";
      stripLeading(node, text[1] === " " ? 2 : 1);
    }
  };
}

// src/lib/shiki-console.ts
var SHELL_LANGS = /* @__PURE__ */ new Set([
  "console",
  "bash",
  "sh",
  "shell",
  "shellscript",
  "shellsession"
]);
function isPromptLine(line) {
  const trimmed = line.replace(/^\s+/, "");
  return trimmed === "$" || trimmed.startsWith("$ ");
}
function lineText2(node) {
  let out = "";
  for (const child of node.children) {
    if (child.type === "text") out += child.value;
    else if (child.type === "element") out += lineText2(child);
  }
  return out;
}
function stripPrompt(node) {
  let seenDollar = false;
  let remaining = 2;
  for (const child of node.children) {
    if (remaining === 0) break;
    if (child.type !== "element") continue;
    for (const grandchild of child.children) {
      if (remaining === 0) break;
      if (grandchild.type !== "text") continue;
      const t = grandchild;
      if (!seenDollar) {
        const idx = t.value.indexOf("$");
        if (idx === -1) continue;
        const take = Math.min(remaining, t.value.length - idx);
        t.value = t.value.slice(0, idx) + t.value.slice(idx + take);
        remaining -= take;
        seenDollar = true;
      } else {
        const take = Math.min(remaining, t.value.length);
        t.value = t.value.slice(take);
        remaining -= take;
      }
    }
  }
}
function transformerConsole() {
  return {
    name: "nub:console",
    preprocess(code) {
      if (!SHELL_LANGS.has(this.options.lang)) return;
      const active = code.split("\n").some(isPromptLine);
      this.meta.nubConsoleActive = active;
    },
    line(node) {
      if (!SHELL_LANGS.has(this.options.lang)) return;
      if (!this.meta.nubConsoleActive) return;
      if (isPromptLine(lineText2(node))) {
        node.properties["data-cmd"] = "";
        stripPrompt(node);
        node.children.unshift({
          type: "element",
          tagName: "span",
          properties: { class: "console-prompt" },
          children: [{ type: "text", value: "$ " }]
        });
      } else {
        node.properties["data-output"] = "";
      }
    }
  };
}

// src/lib/remark-node-version.ts
import { execSync } from "node:child_process";
function getLocalNode() {
  try {
    const raw = execSync("node --version", { encoding: "utf8" }).trim();
    const full = raw.replace(/^v/, "");
    return { full, major: full.split(".")[0] };
  } catch {
    return { full: "26.3.0", major: "26" };
  }
}
var NODE = getLocalNode();
function remarkNodeVersion() {
  return (tree) => {
    const { full, major } = NODE;
    const substitute = (value) => value.split("{{NODE_VERSION}}").join(full).split("{{NODE_MAJOR}}").join(major);
    const walk = (node) => {
      if (!node || typeof node !== "object") return;
      const n = node;
      if ((n.type === "code" || n.type === "inlineCode") && typeof n.value === "string") {
        n.value = substitute(n.value);
      }
      if (Array.isArray(n.children)) for (const child of n.children) walk(child);
    };
    walk(tree);
  };
}

// source.config.ts
var docs = defineDocs({
  dir: "content/docs"
});
var guides = defineDocs({
  dir: "content/guides"
});
var source_config_default = defineConfig({
  mdxOptions: {
    remarkPlugins: [remarkNodeVersion()],
    rehypeCodeOptions: {
      themes: {
        light: "vesper",
        dark: "vesper"
      },
      transformers: [transformerDiff(), transformerConsole()]
    }
  }
});
export {
  source_config_default as default,
  docs,
  guides
};
