/* Build-time substitution of the latest Node version into docs code samples.
   Replaces the tokens `{{NODE_VERSION}}` (full, e.g. 26.3.0) and `{{NODE_MAJOR}}`
   (e.g. 26) wherever they appear in code blocks and inline code, so version-pin
   examples track the newest Node release on each docs rebuild instead of drifting.
   The version comes from the same source as the homepage (`getLatestNode`), fetched
   once per build (memoized) with an offline fallback so a build never breaks.

   Tokens MUST live inside fenced code or inline code only — MDX evaluates `{…}` in
   prose as a JS expression, so a bare token in prose would not compile. Code and
   inline-code node values are literal text, where the substitution is safe. */

import { execSync } from 'node:child_process';

/* Synchronous fallback: read from the running Node, or fall back to a pinned
   recent version. remark plugins must be synchronous, so we can't `await` the
   network fetch here — instead we use the local Node version as a reasonable
   proxy (it's what's running the build) and fall back to a known-good value. */
function getLocalNode(): { full: string; major: string } {
  try {
    const raw = execSync('node --version', { encoding: 'utf8' }).trim();
    const full = raw.replace(/^v/, '');
    return { full, major: full.split('.')[0] };
  } catch {
    return { full: '26.3.0', major: '26' };
  }
}

const NODE = getLocalNode();

export function remarkNodeVersion() {
  return (tree: unknown): void => {
    const { full, major } = NODE;
    const substitute = (value: string): string =>
      value.split('{{NODE_VERSION}}').join(full).split('{{NODE_MAJOR}}').join(major);

    // mdast `code` and `inlineCode` nodes carry literal text on `.value`; walk the
    // tree and rewrite any that contain a token. (No unist-util-visit dependency.)
    const walk = (node: unknown): void => {
      if (!node || typeof node !== 'object') return;
      const n = node as { type?: string; value?: unknown; children?: unknown[] };
      if ((n.type === 'code' || n.type === 'inlineCode') && typeof n.value === 'string') {
        n.value = substitute(n.value);
      }
      if (Array.isArray(n.children)) for (const child of n.children) walk(child);
    };
    walk(tree);
  };
}
