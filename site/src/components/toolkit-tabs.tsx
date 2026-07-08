'use client';

import { useState, type ReactNode } from 'react';
import { Terminal } from './code';

/* High-level overview of the toolchain, up front: four color-coded commands,
   one per accent, that recur throughout the page. Plaintext tabs over a
   horizontal panel that mirrors the band subsections below — the panel leads
   with the command pill as its accent header. No auto-cycling; the reader drives. */

function Mono({ children }: { children: ReactNode }) {
  // 0.95em — Geist Mono a tick under x-height parity with Encode Sans (see the Mono
  // in page.tsx / the inline-`code` rule in global.css).
  return <span className="font-mono text-[0.95em] tracking-[-0.005em] text-fd-foreground">{children}</span>;
}

function Chevron({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={dir === 'left' ? 'm15 18-6-6 6-6' : 'm9 18 6-6-6-6'} />
    </svg>
  );
}

type Accent = 'ember' | 'acid' | 'sky' | 'orchid' | 'pink';
type NodeVersion = { full: string; major: string };

const buildPieces = (node: NodeVersion): {
  accent: Accent;
  command: string;
  label: string;
  title: string;
  blurb: ReactNode;
  replaces: string[];
  lines: { cmd?: string; comment?: string; out?: string }[];
}[] => [
  {
    accent: 'ember',
    command: 'nub <file>',
    label: '文件运行器',
    title: 'TypeScript 优先的 Node.js',
    blurb: (
      <>
        在原生 Node 上运行 <Mono>.ts</Mono>、<Mono>.tsx</Mono> 和 <Mono>.jsx</Mono>，完整支持
        <Mono>tsconfig.json</Mono>、<Mono>.env</Mono> 加载以及现代语法和 Web API。
      </>
    ),
    replaces: ['tsx', 'ts-node', 'tsconfig-paths', 'dotenv'],
    lines: [
      { out: '# 运行一个 TypeScript 文件' },
      { cmd: 'nub index.ts' },
      { out: '# 变更时重启' },
      { cmd: 'nub watch src/server.ts' },
    ],
  },
  {
    accent: 'acid',
    command: 'nub run',
    label: '脚本运行器',
    title: '比 pnpm run 快 24 倍',
    blurb: (
      <>
        <Mono>npm run</Mono> 和 <Mono>pnpm run</Mono> 的直接替代品，支持生命周期钩子、环境
        变量和工作区，减去这些工具每次调用时的 JS 启动开销。
      </>
    ),
    replaces: ['npm run', 'pnpm run'],
    lines: [
      { out: '# 运行一个 package.json 脚本' },
      { cmd: 'nub run dev' },
      { out: '# 每个工作区，按依赖顺序' },
      { cmd: 'nub -r run build' },
    ],
  },
  {
    accent: 'sky',
    command: 'nubx',
    label: '包运行器',
    title: '比 npx 快 19 倍',
    blurb: (
      <>
        用 Rust 解析 <Mono>node_modules/.bin</Mono> 并直接执行二进制文件——包装器中无 Node 进程。
      </>
    ),
    replaces: ['npx', 'pnpm exec'],
    lines: [
      { out: '# 快速运行本地 CLI' },
      { cmd: 'nubx prisma generate' },
      { out: '# 你安装的确切二进制文件' },
      { cmd: 'nubx eslint .' },
    ],
  },
  {
    accent: 'pink',
    command: 'nub install',
    label: '包管理器',
    title: '内置包管理器',
    blurb: (
      <>
        内置的 pnpm 兼容包管理器。它读取你项目已有的锁文件——pnpm、npm 或 bun——以相同格式写回，
        并从你的 <Mono>.npmrc</Mono> 和工作区配置自身。
      </>
    ),
    replaces: ['pnpm install', 'npm install', 'corepack'],
    lines: [
      { out: '# 真实安装，对照你的锁文件' },
      { cmd: 'nub install' },
      { out: '# 冻结 + 干净，用于 CI' },
      { cmd: 'nub ci' },
    ],
  },
  {
    accent: 'orchid',
    command: 'nub node',
    label: 'Node 版本管理器',
    title: '内置 Node 版本管理器',
    blurb: (
      <>
        读取 <Mono>.node-version</Mono> / <Mono>.nvmrc</Mono> 并从 nodejs.org 安装正确的 Node。
        取代 <Mono>nvm</Mono> 和 <Mono>fnm</Mono>。
      </>
    ),
    replaces: ['nvm', 'fnm'],
    lines: [
      { cmd: `echo ${node.major} > .node-version` },
      { cmd: 'nub hello.ts' },
      { out: `Using Node.js ${node.full} (resolved from .node-version)` },
      { out: 'Installed in 9.8s' },
      { out: 'Hello world!' },
    ],
  },
];

const TAB: Record<Accent, { text: string; active: string; hover: string; pill: string; dot: string }> = {
  ember: { text: 'text-ember', active: 'border-ember/50 bg-ember/10', hover: 'hover:bg-ember/10', pill: 'border-ember/40 text-ember', dot: 'bg-ember' },
  acid: { text: 'text-acid', active: 'border-acid/50 bg-acid/10', hover: 'hover:bg-acid/10', pill: 'border-acid/40 text-acid', dot: 'bg-acid' },
  sky: { text: 'text-sky', active: 'border-sky/50 bg-sky/10', hover: 'hover:bg-sky/10', pill: 'border-sky/40 text-sky', dot: 'bg-sky' },
  orchid: { text: 'text-orchid', active: 'border-orchid/50 bg-orchid/10', hover: 'hover:bg-orchid/10', pill: 'border-orchid/40 text-orchid', dot: 'bg-orchid' },
  pink: { text: 'text-pink', active: 'border-pink/50 bg-pink/10', hover: 'hover:bg-pink/10', pill: 'border-pink/40 text-pink', dot: 'bg-pink' },
};

export function ToolkitTabs({ node }: { node: NodeVersion }) {
  const PIECES = buildPieces(node);
  const [active, setActive] = useState(0);
  const piece = PIECES[active];
  const tab = TAB[piece.accent];
  const go = (delta: number) => setActive((i) => (i + delta + PIECES.length) % PIECES.length);

  return (
    <div className="mx-auto max-w-5xl">
      {/* Plaintext segmented tabs: one outer border; active/hover lifts into a pill. */}
      <div className="flex justify-center">
        <div
          role="tablist"
          aria-label="工具链命令"
          className="inline-flex flex-wrap justify-center gap-1 rounded-xl border border-fd-border bg-fd-muted/30 p-1.5"
        >
          {PIECES.map((p, i) => {
            const t = TAB[p.accent];
            const on = i === active;
            return (
              <button
                key={p.command}
                role="tab"
                aria-selected={on}
                onClick={() => setActive(i)}
                className={`rounded-lg border px-4 py-1.5 text-sm font-normal ${t.text} ${
                  on ? t.active : `border-transparent ${t.hover}`
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Horizontal panel — same shape as the band subsections below. */}
      <div className="mt-12 grid items-center gap-10 lg:min-h-[244px] lg:grid-cols-2">
        <div className="min-w-0">
          <span
            className={`inline-flex items-center gap-2 rounded-full border bg-fd-card/50 px-3.5 py-1 font-mono text-sm ${tab.pill}`}
          >
            <span aria-hidden>$</span>
            <span>{piece.command}</span>
          </span>
          <h3 className="mt-4 text-balance font-display text-2xl font-medium leading-snug md:text-3xl">
            {piece.title}
          </h3>
          <p className="mt-4 text-pretty text-lg leading-relaxed text-fd-muted-foreground">
            {piece.blurb}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="text-sm text-fd-muted-foreground">取代</span>
            {piece.replaces.map((r) => (
              <span
                key={r}
                className="rounded-md border border-fd-border bg-fd-card/40 px-2.5 py-1 font-mono text-xs text-fd-muted-foreground"
              >
                {r}
              </span>
            ))}
          </div>
        </div>
        <div className="min-w-0">
          <Terminal lines={piece.lines} />
        </div>
      </div>

      {/* Carousel controls: chevrons flanking position dots. */}
      <div className="mt-10 flex items-center justify-center gap-4">
        <button
          type="button"
          aria-label="上一个"
          onClick={() => go(-1)}
          className="rounded-md border border-fd-border p-1.5 text-fd-muted-foreground hover:border-fd-foreground/30 hover:text-fd-foreground"
        >
          <Chevron dir="left" />
        </button>
        <div className="flex items-center gap-2">
          {PIECES.map((p, i) => (
            <button
              key={p.command}
              type="button"
              aria-label={`显示 ${p.label}`}
              aria-current={i === active}
              onClick={() => setActive(i)}
              // 24×24 hit area (WCAG 2.5.8) with an 8px visual dot centered inside.
              className="group grid h-6 w-6 place-items-center rounded-full"
            >
              <span
                aria-hidden
                className={`block h-2 w-2 rounded-full ${i === active ? TAB[p.accent].dot : 'bg-fd-border group-hover:bg-fd-muted-foreground'}`}
              />
            </button>
          ))}
        </div>
        <button
          type="button"
          aria-label="下一个"
          onClick={() => go(1)}
          className="rounded-md border border-fd-border p-1.5 text-fd-muted-foreground hover:border-fd-foreground/30 hover:text-fd-foreground"
        >
          <Chevron dir="right" />
        </button>
      </div>
    </div>
  );
}
