import { Link } from 'react-router';
import startPromptRaw from '../../public/start.md?raw';
import type { ReactNode } from 'react';
import { InstallTabs } from '@/components/install-tabs';
import { MigrationPrompt, ViewRepoLink } from '@/components/migration-prompt';
import { Terminal, Source, BenchBars } from '@/components/code';
import { ToolkitTabs } from '@/components/toolkit-tabs';
import { StarNudge } from '@/components/star-nudge';
import { getLatestNode } from '@/lib/node-version';
import { HomeNav } from '@/components/home-nav';
import { Wordmark } from '@/components/wordmark';
import { HOME_HEAD, useDocumentHead } from '@/lib/meta';

export function HomePage() {
  useDocumentHead(HOME_HEAD);
  return (
    <div className="relative w-full overflow-x-hidden">
      <HomeNav />
      <Hero />
      <Toolkit />
      <RunFileBand />
      <RunScriptBand />
      <NubxBand />
      <HypermanagerBand />
      <FinalCta />
      <Footer />
    </div>
  );
}

/* --------------------------------------------------------------- primitives */

function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-7xl px-6 ${className}`}>{children}</div>;
}

function Mono({ children }: { children: ReactNode }) {
  // 0.95em — Geist Mono set a tick under x-height parity with Encode Sans so the
  // token reads in-scale with the sentence rather than a hair large (same value as
  // inline `code` in global.css).
  return <span className="font-mono text-[0.95em] tracking-[-0.005em] text-fd-foreground">{children}</span>;
}

/* An external link to upstream docs (Node, oxc). Neutral underline that brightens
   on hover; opens in a new tab. Wrap a <Mono> inside for a linked code term. */
function DocLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="underline decoration-dotted decoration-fd-muted-foreground/50 underline-offset-4 hover:decoration-fd-muted-foreground"
    >
      {children}
    </a>
  );
}

/* Inline code sized for a display heading: monospace, a touch smaller than the
   serif around it, with a faint tinted pill so a command reads as a command. */
function HeadingCode({ children }: { children: ReactNode }) {
  return (
    <code className="rounded-md border border-fd-border/70 bg-fd-muted/40 px-2 py-0.5 align-[-0.035em] font-mono text-[0.66em] font-normal tracking-tight text-fd-foreground">
      {children}
    </code>
  );
}

type Accent = 'ember' | 'acid' | 'sky' | 'orchid' | 'pink';
const ACCENT_TEXT: Record<Accent, string> = {
  ember: 'text-ember',
  acid: 'text-acid',
  sky: 'text-sky',
  orchid: 'text-orchid',
  pink: 'text-pink',
};
const ACCENT_PILL: Record<Accent, string> = {
  ember: 'border-ember/40 text-ember',
  acid: 'border-acid/40 text-acid',
  sky: 'border-sky/40 text-sky',
  orchid: 'border-orchid/40 text-orchid',
  pink: 'border-pink/40 text-pink',
};

/* The centered top-of-band header: a command pill + serif title + subhead. */
function BandHeader({
  command,
  title,
  subhead,
  accent,
  showDollar = true,
}: {
  command: string;
  title: ReactNode;
  subhead: ReactNode;
  accent: Accent;
  showDollar?: boolean;
}) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <div
        className={`inline-flex items-center gap-2 rounded-full border bg-fd-card/50 px-4 py-1.5 font-mono text-sm ${ACCENT_PILL[accent]}`}
      >
        {showDollar ? <span aria-hidden>$</span> : null}
        <span>{command}</span>
      </div>
      <h2 className="mt-6 text-balance font-display text-4xl font-medium leading-[1.05] tracking-tight md:text-5xl">
        {title}
      </h2>
      <p className="mx-auto mt-5 max-w-2xl text-balance text-lg leading-relaxed text-fd-muted-foreground">
        {subhead}
      </p>
    </div>
  );
}

/* A subsection inside a band: small prose column + a visual, alternating side. */
function Feature({
  eyebrow,
  title,
  body,
  visual,
  accent,
  reverse = false,
}: {
  eyebrow: string;
  title: ReactNode;
  body: ReactNode;
  visual: ReactNode;
  accent: Accent;
  reverse?: boolean;
}) {
  return (
    <div className="grid items-center gap-12 py-14 xl:grid-cols-2">
      <div className={`min-w-0 ${reverse ? 'xl:order-2' : ''}`}>
        <p className={`eyebrow ${ACCENT_TEXT[accent]}`}>{eyebrow}</p>
        <h3 className="mt-3 text-balance font-display text-2xl font-medium leading-snug md:text-3xl">
          {title}
        </h3>
        <p className="mt-4 text-pretty text-lg leading-relaxed text-fd-muted-foreground">
          {body}
        </p>
      </div>
      <div className={`min-w-0 ${reverse ? 'xl:order-1' : ''}`}>{visual}</div>
    </div>
  );
}

/* ---------------------------------------------------------------- Hero variants */

const heroLines = (major: string) => [
  { cmd: 'nub index.ts', comment: 'TypeScript 优先的 Node.js 运行时' },
  { cmd: 'nub run dev', comment: '比 pnpm run 快 24 倍' },
  { cmd: 'nubx prisma generate', comment: '比 npx 快 19 倍' },
  { cmd: 'nub install', comment: '比 pnpm install 快 5 倍' },
  { cmd: 'nub watch src/server.ts', comment: '原生监听模式' },
  { cmd: 'nub pm shim', comment: '内置 Corepack 式垫片' },
  { cmd: `nub node install ${major}`, comment: 'Node 版本管理器' },
];

function HeroPill() {
  return (
    <Link
      to="/docs"
      className="group inline-flex items-center gap-2 rounded-full border border-fd-border bg-fd-card/50 py-1 pl-1 pr-3 text-sm leading-none text-fd-muted-foreground hover:border-ember/50"
    >
      {/* flex items-center centers all three optically (verified to <0.25px against the
          pill center); no manual vertical nudges. */}
      <span className="rounded-full bg-ember px-2.5 py-0.5 font-mono text-[0.7rem] font-medium uppercase tracking-wider text-[#fffdf8] dark:text-[#160c08]">
        新
      </span>
      <span className="text-fd-foreground">Nub 介绍</span>
      <span
        aria-hidden
        className="text-fd-muted-foreground transition-transform group-hover:translate-x-0.5"
      >
        →
      </span>
    </Link>
  );
}

function HeroH1({ className = '' }: { className?: string }) {
  return (
    <h1
      className={`text-balance font-display font-medium leading-[1.2] tracking-tight text-fd-foreground ${className}`}
    >
      全能 JavaScript 工具包，{' '}
      <span className="italic text-ember">增强</span> Node.js 而非试图取代它
    </h1>
  );
}

function HeroSub({ className = '' }: { className?: string }) {
  return (
    <p
      className={`text-balance text-lg leading-[1.75] text-fd-muted-foreground md:text-xl ${className}`}
    >
      TypeScript 优先的 Node.js 工具链。在你已有的{' '}
      <span className="text-fd-foreground">node</span>{' '}和包管理器上运行 TypeScript 文件、{' '}
      <Mono>package.json</Mono>{' '}脚本和本地 CLI。无需新运行时，无锁定。
    </p>
  );
}

function Hero() {
  const node = getLatestNode();
  const startPrompt = startPromptRaw;
  return (
    <section className="relative border-b border-fd-border">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-50"
        style={{
          background:
            'radial-gradient(55% 50% at 50% -5%, rgba(255,93,59,0.16), transparent 70%)',
        }}
      />
      {/* Handwritten "Leave a star" annotation in the hero's top-right; its arrow
          swoops up to the star pill in the bar above. Mounted here but PORTALS to
          <body> so it renders over the nav (escaping the hero's stacking context);
          only the home route mounts it. Optional — see StarNudge. */}
      <StarNudge />
      {/* Wider than the rest of the page (smaller gutters) so the H1 has room
          and never breaks past 3 lines. Stacks to one column below xl. */}
      <div className="relative mx-auto flex min-h-[calc(100svh-3.5rem)] w-full max-w-[88rem] items-center px-6 py-16 sm:px-8">
        <div className="grid w-full items-center gap-12 xl:grid-cols-[minmax(0,1fr)_minmax(640px,1fr)] xl:gap-12">
          <div className="min-w-0">
            <HeroPill />
            {/* Fluid in the 2-col zone: the xl grid squeezes the heading column to
                ~528px at the 1280 boundary, where a flat 48px wraps to 4 lines.
                clamp() scales the type with the viewport so it stays ≤3 lines through
                the squeeze, then caps at 48px once there's room. Single-column (<xl)
                keeps the flat 4xl/5xl — the heading is full-width there. */}
            <HeroH1 className="mt-6 text-4xl md:text-5xl xl:text-[clamp(2.3rem,3vw,3rem)]" />
            <HeroSub className="mt-6" />
            <div className="mt-9">
              <InstallTabs />
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
              <MigrationPrompt prompt={startPrompt} />
              <ViewRepoLink />
            </div>
          </div>
          <Terminal size="lg" className="w-full min-w-0 max-w-2xl xl:max-w-none" lines={heroLines(node.major)} />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------- Toolkit */

/* Replaces the old "pile" section: a color-coded, auto-advancing overview of the
   four commands, introducing the accent system each band below reuses. The
   interactive tabs live in the ToolkitTabs client component. */
function Toolkit() {
  const node = getLatestNode();
  return (
    <section className="border-b border-fd-border">
      <Container className="py-28 md:py-[180px]">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow text-fd-muted-foreground">工具链</p>
          <h2 className="mt-3 text-balance font-display text-3xl font-medium leading-tight md:text-4xl">
            Node.js 全能工具包
          </h2>
          <p className="mt-4 text-balance text-lg leading-relaxed text-fd-muted-foreground">
            一个 Rust 二进制文件，运行你的文件和脚本、安装依赖、管理 Node 本身。
          </p>
        </div>
        <div className="mt-10">
          <ToolkitTabs node={node} />
        </div>
      </Container>
    </section>
  );
}

/* ----------------------------------------------------------- Band: nub <file> */

function RunFileBand() {
  const node = getLatestNode();
  return (
    <section className="border-b border-fd-border">
      <Container className="py-32 md:py-[180px]">
        <BandHeader
          command={'nub <file>'}
          title="TypeScript 优先的 Node.js"
          subhead={
            <>
              Nub 在原生 Node 之上添加了对 TypeScript、JSX、装饰器、<Mono>.env</Mono>{' '}文件、
              YAML/TOML 导入以及现代语法和 API 的支持。与 <Mono>node</Mono> 逐旗兼容。由 Rust 和 oxc 驱动。
            </>
          }
          accent="ember"
        />

        <div className="mt-10 divide-y divide-fd-border/60">
          <Feature
            accent="ember"
            eyebrow="架构"
            title="Rust 转译，真实 Node 运行"
            body={
              <>
                Nub 使用{' '}
                <DocLink href="https://oxc.rs">oxc</DocLink>{' '}
                （编译为{' '}
                <DocLink href="https://nodejs.org/api/n-api.html">原生 Node 插件</DocLink>）在内存中转译你的代码，
                并在原生{' '}
                <Mono>node</Mono>{' '}二进制文件上运行输出。没有 Nub 运行时，只有真实的 Node。
                支持 Node.js 18 LTS 及更新版本。
              </>
            }
            visual={
              <Terminal
                lines={[
                  { cmd: 'nub app.ts' },
                  { out: '# oxc 在内存中转译，然后由原生 node 运行' },
                  { out: `running on node v${node.full}` },
                ]}
              />
            }
          />

          <Feature
            accent="ember"
            reverse
            eyebrow="TypeScript 优先"
            title="完整的 TypeScript 支持，不仅仅是类型擦除"
            body={
              <>
                近期版本的 Node 支持{' '}
                <DocLink href="https://nodejs.org/api/typescript.html">类型擦除</DocLink>，
                它会移除注解但拒绝不可擦除的语法。Nub 的加载钩子通过原生插件转译每个文件，
                因此枚举、参数属性和 Node 不允许的无扩展名导入都能正常工作。
              </>
            }
            visual={
              <Source
                lang="tsx"
                code={`import { Model } from "./base"   // extensionless → ./base.ts

enum Status { Draft, Sent, Paid }

class Invoice extends Model {
  constructor(public status = Status.Draft) {} // parameter property
}`}
              />
            }
          />

          <Feature
            accent="ember"
            eyebrow="tsconfig"
            title="尊重你的 tsconfig.json"
            body={
              <>
                Nub 解析你的 <Mono>tsconfig.json</Mono>{' '}（包括{' '}
                <Mono>{'"extends"'}</Mono>）并通过{' '}
                <DocLink href="https://nodejs.org/api/module.html#moduleregisterhooksoptions">
                  <Mono>module.registerHooks()</Mono>
                </DocLink>{' '}解析钩子将其 <Mono>paths</Mono>{' '}注入 Node 自身的解析器。
                不再需要 <Mono>tsconfig-paths</Mono>，Node.js 与你的编辑器之间也不再不一致。
              </>
            }
            visual={
              <Source
                lang="json"
                code={`// tsconfig.json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"],
      "@db": ["src/db/index.ts"]
    }
  }
}`}
              />
            }
          />

          <Feature
            accent="ember"
            reverse
            eyebrow="环境变量"
            title="自动加载 .env 文件"
            body={
              <>
                Nub 读取 <Mono>.env</Mono>、<Mono>.env.local</Mono> 和{' '}
                <Mono>.env.[NODE_ENV]</Mono>{' '}并在 Node 启动前注入。无需{' '}
                <Mono>dotenv</Mono>。通过{' '}
                <Mono>{'${VAR}'}</Mono>{' '}自动展开变量，与 Vite 和 Next.js 一致。
              </>
            }
            visual={
              <Source
                lang="bash"
                code={`# .env
APP=acme
DATABASE_URL=postgres://localhost/\${APP}_dev

# No dotenv. No cross-env. No import "dotenv/config".
$ nub server.ts`}
              />
            }
          />

          <Feature
            accent="ember"
            eyebrow="现代语法"
            title={<>装饰器、JSX 和 <HeadingCode>using</HeadingCode></>}
            body={
              <>
                Nub 支持装饰器和 JSX，根据你的{' '}
                <Mono>tsconfig.json</Mono>{' '}设置进行转译。完整支持{' '}
                <DocLink href="https://www.typescriptlang.org/tsconfig/#emitDecoratorMetadata">
                  <Mono>emitDecoratorMetadata</Mono>
                </DocLink>{' '}和显式资源管理，无需构建步骤。
              </>
            }
            visual={
              <Source
                lang="tsx"
                code={`await using db = await connect()    // disposed at scope end

@sealed                             // legacy decorator
class User {}

const view = <Hello name="world" /> // JSX in .tsx`}
              />
            }
          />

          <Feature
            accent="ember"
            reverse
            eyebrow="加载器"
            title="导入 JSON、YAML 和 TOML"
            body={
              <>
                直接导入 <Mono>.yml</Mono>、<Mono>.yaml</Mono>、<Mono>.toml</Mono>、{' '}
                <Mono>.json5</Mono> 和 <Mono>.jsonc</Mono>{' '}文件。{' '}
                <DocLink href="https://nodejs.org/api/module.html#moduleregisterhooksoptions">
                  <Mono>module.registerHooks()</Mono>
                </DocLink>{' '}加载钩子将它们通过 Nub 原生插件中的快速 Rust 解析器路由，
                将每个导入解析为纯 JavaScript 对象。（另外，<Mono>.txt</Mono>{' '}也可以）
              </>
            }
            visual={
              <Source
                lang="ts"
                code={`import config from "./config.yaml"   // parsed object
import flags  from "./feature.jsonc" // comments stripped
import pkg    from "./Cargo.toml"    // parsed object
import prompt from "./prompt.txt"    // string

const { host, port } = config        // destructure fields`}
              />
            }
          />

          <Feature
            accent="ember"
            eyebrow="自动重启"
            title="依赖感知的监听模式"
            body={
              <>
                由{' '}
                <DocLink href="https://nodejs.org/api/cli.html#--watch">
                  <Mono>node --watch</Mono>
                </DocLink> 驱动，Nub 的 <Mono>watch</Mono>{' '}命令
                监听入口文件或任何间接导入的文件变更。
                还添加了 TypeScript/JSX sourcemap 支持，并监听你的 <Mono>package.json</Mono>、tsconfig 和{' '}
                <Mono>.env</Mono>{' '}文件。
              </>
            }
            visual={
              <Terminal
                lines={[
                  { cmd: 'nub watch src/server.ts' },
                  { out: 'Listening on http://localhost:3000' },
                  { out: ' ' },
                  { out: '↺ src/db.ts 已变更 — 正在重启' },
                  { out: 'Listening on http://localhost:3000' },
                ]}
              />
            }
          />

          <Feature
            accent="ember"
            reverse
            eyebrow="Node 版本管理"
            title="按需自动安装 Node"
            body={
              <>
                Nub 读取你的 <Mono>.node-version</Mono>、<Mono>.nvmrc</Mono> 或{' '}
                <Mono>engines</Mono>/<Mono>devEngines</Mono>{' '}锁定，并在确切版本上运行你的代码。
                如果该版本不在你的机器上，Nub 会从 nodejs.org 下载、校验校验和并即时安装——取代 <Mono>nvm</Mono>{' '}
                和 <Mono>fnm</Mono>。你也可以{' '}
                <Link
                  to="/docs/node"
                  className="underline decoration-dotted decoration-fd-muted-foreground/50 underline-offset-4 hover:decoration-fd-muted-foreground"
                >
                  手动管理版本
                </Link>。
              </>
            }
            visual={
              <Terminal
                lines={[
                  { cmd: `echo ${node.major} > .node-version` },
                  { cmd: 'nub hello.ts' },
                  { out: `Using Node.js ${node.full} (resolved from .node-version)` },
                  { out: 'Installed in 9.8s' },
                  { out: 'Hello world!' },
                ]}
              />
            }
          />

          <Feature
            accent="ember"
            eyebrow="性能"
            title="可忽略的开销，媲美原生 Node"
            body={
              <>
                Nub 通过其原生 Rust 插件在内存中转译每个文件，然后在真实的
                <Mono>node</Mono>{' '}二进制文件上运行。它自身的启动只需几毫秒的 Rust，
                被 Node 的启动时间所淹没，因此 <Mono>.ts</Mono>{' '}文件的启动速度与原生{' '}
                <Mono>node</Mono>{' '}相当，比 <Mono>tsx</Mono> 快约 2.9 倍——后者每次运行都要加载 esbuild
                及其加载器钩子。
              </>
            }
            visual={
              <div className="nub-code-panel rounded-xl border p-6">
                {/* Source: benchmarks/results.md "Direct TS execution". */}
                <p className="nub-code-muted mb-5 font-mono text-[0.7rem] uppercase tracking-[0.14em]">
                  run a TypeScript file · macOS
                </p>
                <BenchBars
                  accent="ember"
                  max={128}
                  rows={[
                    { cmd: 'node hello.ts', ms: 44 },
                    { cmd: 'nub hello.ts', ms: 44, us: true },
                    { cmd: 'tsx hello.ts', ms: 128, ratio: 2.9 },
                  ]}
                />
                <a
                  href="https://github.com/nubjs/nub/blob/main/benchmarks/results.md#direct-ts-execution-nub-hellots-vs-node-vs-tsx-vs-bun"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nub-code-link nub-code-muted mt-3 inline-block py-1.5 font-mono text-[0.7rem] uppercase tracking-[0.14em] underline decoration-dotted underline-offset-4"
                >
                  查看基准 →
                </a>
              </div>
            }
          />

          <Compatibility />

          <Feature
            accent="ember"
            reverse
            eyebrow="真正的直接替换"
            title={<>与 <HeadingCode>node</HeadingCode> 逐旗兼容</>}
            body={
              <>
                Nub <span className="italic">确实</span>是{' '}
                <Mono>node</Mono>{' '}的直接替代品。每个 V8 和 Node 标志、<Mono>NODE_OPTIONS</Mono>、argv、退出
                码和信号行为完全一致——Nub 将它们直接转发给它运行的{' '}
                <Mono>node</Mono>。在任何脚本、Dockerfile 或 CI 步骤中将 <Mono>node</Mono>{' '}替换为 <Mono>nub</Mono>{' '}；
                其他什么都不用改。
              </>
            }
            visual={
              <Terminal
                lines={[
                  {
                    cmd: `NODE_OPTIONS='--enable-source-maps' nub \\
  --max-old-space-size=8192 \\
  --import ./instrument.js \\
  app.ts --port 3000`,
                  },
                ]}
              />
            }
          />

          <Feature
            accent="ember"
            eyebrow="无 Nub 特定 API"
            title="零锁定"
            body={
              <>
                Nub <span className="text-fd-foreground">不是运行时</span>。你的代码
                使用原生 <Mono>node</Mono> 运行。Nub 只是转译你的代码、填充
                缺失的全局 API、设置一些标志，并对 Node 的模块解析进行增量修改以改善 TypeScript 支持。
              </>
            }
            visual={
              <ul className="space-y-3">
                {RULES.map((rule) => (
                  <li
                    key={rule}
                    className="flex items-center gap-3 border-b border-fd-border/60 pb-3 font-mono text-sm text-fd-foreground"
                  >
                    <span className="text-ember" aria-hidden>✗</span>
                    {rule}
                  </li>
                ))}
              </ul>
            }
          />

          <ModernApis />
        </div>
      </Container>
    </section>
  );
}

/* Modern web-platform + TC39 APIs and syntax. */
const APIS: { name: string; label: string }[] = [
  { name: 'Web Workers', label: '自动填充' },
  { name: 'Temporal', label: '< 26 填充' },
  { name: 'URLPattern', label: '< 24 填充' },
  { name: 'WebSocket', label: '< 22 取消标志' },
  { name: 'navigator.locks', label: '自动填充' },
  { name: 'localStorage', label: '自动取消标志' },
  { name: 'using / await using', label: '转译' },
  { name: 'node:sqlite', label: '< 23 取消标志' },
  { name: 'vm.Module', label: '自动取消标志' },
  { name: 'RegExp.escape', label: '< 24 填充' },
  { name: 'Promise.try', label: '< 24 填充' },
  { name: 'Float16Array', label: '< 24 填充' },
];

function ModernApis() {
  return (
    <div className="py-14">
      <div className="mx-auto max-w-2xl text-center">
        <p className="eyebrow text-ember">前向兼容</p>
        <h3 className="mt-3 text-balance font-display text-2xl font-medium md:text-3xl">
          现代 API 和语法，全面支持
        </h3>
        <p className="mt-4 text-balance text-lg leading-relaxed text-fd-muted-foreground">
          Nub 填充了如{' '}
          <DocLink href="https://tc39.es/proposal-temporal/"><Mono>Temporal</Mono></DocLink>{' '}和{' '}
          <DocLink href="https://developer.mozilla.org/en-US/docs/Web/API/Worker"><Mono>Worker</Mono></DocLink> 等 API，
          添加了对如{' '}
          <DocLink href="https://github.com/tc39/proposal-explicit-resource-management"><Mono>using</Mono></DocLink> 等
          新 ECMAScript 语法的支持，并取消了所有实验性 Node.js 功能的标志。
        </p>
      </div>
      <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {APIS.map((api) => (
          <div
            key={api.name}
            className="rounded-lg border border-fd-border bg-fd-card/40 px-4 py-3.5"
          >
            <div className="font-mono text-sm text-fd-foreground">{api.name}</div>
            <div className="mt-1 font-mono text-[0.7rem] uppercase tracking-wider text-fd-muted-foreground">
              {api.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ Band: nub run */

function RunScriptBand() {
  return (
    <section className="border-b border-fd-border">
      <Container className="py-32 md:py-[180px]">
        <BandHeader
          command="nub run"
          title={<>比 <HeadingCode>pnpm run</HeadingCode> 快 24 倍</>}
          subhead={
            <>
              <Mono>npm run</Mono>{' '}和 <Mono>pnpm run</Mono> 的直接替代品，支持生命周期
              钩子、<Mono>npm_*</Mono>{' '}环境变量和参数转发，无需这些基于 Node 的工具每次调用时的
              JS 启动开销。
            </>
          }
          accent="acid"
        />

        <div className="mt-10 divide-y divide-fd-border/60">
          <Feature
            accent="acid"
            eyebrow="性能"
            title="以 Rust 的速度运行 package.json 脚本"
            body={
              <>
                使用 <Mono>npm run</Mono>{' '}或 <Mono>pnpm run</Mono> 运行的脚本会感觉明显卡顿——
                它们是 Node.js 程序，每次调用都要冷加载包管理器自身的 JavaScript（配置、工作区探测等）
                然后才能运行你的脚本——而 Nub 的运行器是一个没有自身启动开销的 Rust 二进制文件。
              </>
            }
            visual={
              <div className="nub-code-panel rounded-xl border p-6">
                {/* Source: tests/bench/script-runner, warm script-dispatch bench, M1 Max, Node v26.2.0, hyperfine 50 runs. */}
                <p className="nub-code-muted mb-5 font-mono text-[0.7rem] uppercase tracking-[0.14em]">
                  script dispatch · warm · 50 runs · macOS
                </p>
                <BenchBars
                  accent="acid"
                  max={442.7}
                  rows={[
                    { cmd: 'nub run', ms: 14.7, us: true },
                    { cmd: 'node --run', ms: 32.2, ratio: 2.2 },
                    { cmd: 'npm run', ms: 329.9, ratio: 22 },
                    { cmd: 'pnpm run', ms: 442.7, ratio: 30 },
                  ]}
                />
                <a
                  href="https://github.com/nubjs/nub/tree/main/tests/bench/script-runner"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nub-code-link nub-code-muted mt-3 inline-block py-1.5 font-mono text-[0.7rem] uppercase tracking-[0.14em] underline decoration-dotted underline-offset-4"
                >
                  查看基准 →
                </a>
              </div>
            }
          />

          <Feature
            accent="acid"
            reverse
            eyebrow="pnpm run 的直接替代"
            title={<>与 <HeadingCode>pnpm run</HeadingCode> 逐旗兼容</>}
            body={
              <>
                Nub 接受 <Mono>pnpm run</Mono> 的标志，拼写和语义完全相同，甚至包括那些冷门的递归标志。
                将 <Mono>pnpm</Mono>{' '}替换为{' '}
                <Mono>nub</Mono>{' '}，你的 CI 脚本原样运行，只是更快。
              </>
            }
            visual={
              <Terminal
                lines={[
                  { cmd: 'nub run build', comment: '普通脚本运行' },
                  { cmd: 'nub run test -- --coverage', comment: '传递参数' },
                  { cmd: 'nub -r --if-present lint', comment: '跳过没有该脚本的包' },
                  { cmd: 'nub -r --parallel --no-bail test', comment: '同时运行，收集所有结果' },
                  { cmd: 'nub -r --resume-from @org/api --stream build', comment: 'CI 重启，流式输出' },
                ]}
              />
            }
          />

          <Feature
            accent="acid"
            eyebrow="工作区"
            title="Monorepo 友好"
            body={
              <>
                Nub 实现了 pnpm 的 <Mono>--filter</Mono>{' '}语法和{' '}
                <Mono>-r</Mono>，从 <Mono>package.json#workspaces</Mono>{' '}
                或 <Mono>pnpm-workspace.yaml</Mono> 读取工作区。你现有的 filter 命令原样工作。
              </>
            }
            visual={
              <Terminal
                lines={[
                  { cmd: 'nub -r run build', comment: '每个包，拓扑排序' },
                  { cmd: 'nub --filter @org/api dev', comment: '单个包' },
                  { cmd: 'nub --filter ...@org/web build', comment: '+ 其依赖' },
                  { cmd: 'nub --filter "[main]" test', comment: '自 main 分支以来变更的' },
                ]}
              />
            }
          />
        </div>
      </Container>
    </section>
  );
}

/* --------------------------------------------------------------- Band: nubx */

function NubxBand() {
  return (
    <section className="border-b border-fd-border">
      <Container className="py-32 md:py-[180px]">
        <BandHeader
          command="nubx"
          title={<>比 <HeadingCode>npx</HeadingCode> 快 19 倍</>}
          subhead={
            <>
              <Mono>nubx</Mono>{' '}命令用 Rust 解析 <Mono>node_modules/.bin</Mono>{' '}
              并直接执行二进制文件——包装器中没有 Node 进程。<Mono>npx</Mono>{' '}
              和 <Mono>pnpm dlx</Mono> 的直接替代品：运行本地 bin，或从注册表获取未安装的。
            </>
          }
          accent="sky"
        />

        <div className="mt-10 divide-y divide-fd-border/60">
          <Feature
            accent="sky"
            eyebrow="性能"
            title="让命令感觉瞬间响应"
            body={
              <>
                调用原生 CLI 如 <Mono>esbuild</Mono> 时，<Mono>npx</Mono>{' '}
                本身（用 JS 编写）会增加明显的 200ms 冷启动延迟，即使运行的 CLI 命令本身是瞬时的。
                Nub 遍历{' '}
                <Mono>node_modules/.bin</Mono>{' '}并直接执行二进制文件。
              </>
            }
            visual={
              <div className="nub-code-panel rounded-xl border p-6">
                {/* Source: benchmarks/results.md "Bin runner". */}
                <p className="nub-code-muted mb-5 font-mono text-[0.7rem] uppercase tracking-[0.14em]">
                  esbuild --version · macOS
                </p>
                <BenchBars
                  accent="sky"
                  max={226}
                  rows={[
                    { cmd: 'nubx esbuild --version', ms: 11, us: true },
                    { cmd: 'pnpm exec esbuild --version', ms: 191, ratio: 17 },
                    { cmd: 'npx esbuild --version', ms: 226, ratio: 19 },
                  ]}
                />
                <a
                  href="https://github.com/nubjs/nub/blob/main/benchmarks/results.md#bin-runner-nubx--nub-exec-vs-pnpm-exec-vs-npx"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nub-code-link nub-code-muted mt-3 inline-block py-1.5 font-mono text-[0.7rem] uppercase tracking-[0.14em] underline decoration-dotted underline-offset-4"
                >
                  查看基准 →
                </a>
              </div>
            }
          />

          <Feature
            accent="sky"
            reverse
            eyebrow="pnpm exec 的直接替代"
            title={<>与 <HeadingCode>pnpm exec</HeadingCode> 逐旗兼容</>}
            body={
              <>
                <Mono>nubx</Mono>{' '}和 <Mono>nub exec</Mono>{' '}命令接受{' '}
                <Mono>pnpm exec</Mono> 的标志，<Mono>nub dlx</Mono>{' '}匹配{' '}
                <Mono>pnpm dlx</Mono>，包括 shell 模式。将 <Mono>pnpm</Mono>{' '}替换为{' '}
                <Mono>nub</Mono>{' '}，你熟悉的命令就能运行。
              </>
            }
            visual={
              <Terminal
                lines={[
                  { cmd: 'nub exec -r tsc --build', comment: '跨工作区' },
                  { cmd: 'nub exec --parallel vitest', comment: '每个包同时运行' },
                  { cmd: "nub dlx -p cowsay -c 'cowsay hi | tr a-z A-Z'", comment: 'dlx shell 模式' },
                ]}
              />
            }
          />

          <Feature
            accent="sky"
            eyebrow="解析"
            title="兼容任何包管理器"
            body={
              <>
                Nub 从{' '}<Mono>node_modules/.bin</Mono>{' '}
                解析本地安装的 CLI，无论它是哪个包管理器安装的——因此你无需切换包管理器即可获得 Nub 的性能。
              </>
            }
            visual={
              <Terminal
                lines={[
                  { cmd: 'nubx eslint .', comment: "成员的 .bin 优先" },
                  { cmd: 'nubx prisma generate', comment: '然后是工作区根' },
                  { cmd: 'nubx tsc --noEmit', comment: '然后是祖先目录' },
                  { cmd: 'nubx --node some-cli', comment: '在原生 Node 下运行' },
                ]}
              />
            }
          />
        </div>
      </Container>
    </section>
  );
}

/* ------------------------------------------------------------ Compatibility */

/* Source: tests/cross-runtime/results.json `scores.denoExclusions`, using Node 26.7.0's own test tree (tests/node-suite at v26.7.0) with Deno's directory set and config skips applied. Rate = the share of the tests real Node passes that this runtime ALSO passes, so numerator and denominator come from the same set. */
const COMPAT = [
  { name: 'Node 26.7', rate: 100, tests: '4,690 / 4,690', us: false, dim: false },
  { name: 'Nub', rate: 98.4, tests: '4,613 / 4,690', us: true, dim: false },
  { name: 'Deno 2.9', rate: 72.4, tests: '3,397 / 4,690', us: false, dim: true },
  { name: 'Bun 1.4', rate: 68.5, tests: '3,214 / 4,690', us: false, dim: true },
];

function Compatibility() {
  return (
    <div className="py-14">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow text-ember">兼容性</p>
          <h3 className="mt-3 text-balance font-display text-2xl font-medium leading-snug md:text-3xl">
            Node 兼容，因为它<span className="italic">就是</span> Node
          </h3>
          <p className="mt-5 text-balance text-lg leading-relaxed text-fd-muted-foreground">
            你的代码由原生 <Mono>node</Mono>{' '}二进制文件转译和执行，因此它
            运行在真实的 Node 上，而非重新实现。这就是兼容性的来源。
          </p>
        </div>

        <div className="mx-auto mt-12 max-w-3xl space-y-5">
          {COMPAT.map((r) => {
            // Short bars can't fit the label inside the fill (it gets clipped),
            // so for anything under ~22% the label sits just outside the fill.
            const labelInside = r.rate >= 22;
            return (
              <div key={r.name} className="grid grid-cols-[5.5rem_1fr_auto] items-center gap-3 sm:grid-cols-[7.5rem_1fr_auto] sm:gap-4">
                <span className={`font-mono text-sm ${r.us ? 'font-semibold text-ember' : 'text-fd-foreground'}`}>
                  {r.name}
                </span>
                <div className="flex h-8 items-center overflow-hidden rounded-md bg-fd-card/50">
                  <div
                    className={`flex h-full shrink-0 items-center justify-end pr-3 ${r.us ? 'bg-ember/85' : r.dim ? 'bg-fd-foreground/15' : 'bg-fd-foreground/25'}`}
                    style={{ width: `${r.rate}%` }}
                  >
                    {labelInside ? (
                      <span className={`font-mono text-xs font-medium ${r.us ? 'text-fd-primary-foreground' : 'text-fd-foreground'}`}>
                        {r.rate}%
                      </span>
                    ) : null}
                  </div>
                  {labelInside ? null : (
                    <span className="ml-2 font-mono text-xs font-medium text-fd-foreground">
                      {r.rate}%
                    </span>
                  )}
                </div>
                <span className="font-mono text-xs tabular-nums text-fd-muted-foreground">{r.tests}</span>
              </div>
            );
          })}
        </div>
        <p className="mx-auto mt-6 max-w-lg text-center text-sm leading-relaxed text-fd-muted-foreground">
          在 Deno 的兼容性视角下运行 Node 26.7 自带的测试集，对照原生 Node 评分。Nub 未通过的 77 项大多在断言 Nub 自己安装的机制（权限模型、模块加载钩子、测试运行器、编译缓存）或受预加载影响的堆栈与输出快照。<br/>
          <a
            href="https://github.com/nubjs/nub/tree/main/tests/cross-runtime"
            target="_blank"
            rel="noopener noreferrer"
            className="text-fd-muted-foreground underline decoration-dotted decoration-fd-muted-foreground/60 underline-offset-4 hover:text-fd-foreground"
          >
            查看基准测试仓库
          </a>
        </p>
    </div>
  );
}

/* ------------------------------------------------------------------ Lock-in */

const RULES = [
  '无 Nub 全局变量',
  '无 nub:* 模块命名空间',
  '无 @nub/* npm 作用域',
  'package.json 中无 "nub" 字段',
  '无 nub 命名的锁文件',
];

/* -------------------------------------------------------------- Final CTA */

/* ----------------------------------------------------------- Built-in package manager */

/* Per-config-field support across package managers. Cells derive directly from
   crates/nub-cli/src/pm_engine/config_scope.rs and pm_engine/mod.rs — do NOT
   edit a cell without changing the code it mirrors. Exception: the
   `packageExtensions` row has no pm_engine dialect-scoping (no per-PM conflict);
   the nub=yes cell is grounded in the embedded aube engine, which honors a
   top-level `packageExtensions` natively (vendor/aube/crates/aube-manifest/src/lib.rs
   `package_extensions()` → resolver package_ext.rs). Same for `allowBuilds` — a real
   pnpm field (pnpm-workspace.yaml; pnpm/core/types/src/package.ts) that aube reads via
   its pnpm-compat settings family; bun honors none of it (only `trustedDependencies`).
   Both bun=no cells verified: zero refs in bun source + docs. Legend:
     yes  — honored
     no   — ignored
     —    — n/a
   Notes encode the version gates the code enforces. */
const PM_COLUMNS = ['npm', 'pnpm', 'yarn', 'bun', 'nub'] as const;
type Cell = 'yes' | 'no' | 'na';
const PM_MATRIX: { field: ReactNode; cells: Record<(typeof PM_COLUMNS)[number], Cell> }[] = [
  {
    field: <><Mono>workspaces</Mono></>,
    cells: { npm: 'yes', pnpm: 'yes', yarn: 'yes', bun: 'yes', nub: 'yes' },
  },
  {
    field: <><Mono>overrides</Mono></>,
    cells: { npm: 'yes', pnpm: 'no', yarn: 'no', bun: 'yes', nub: 'yes' },
  },
  {
    field: <><Mono>resolutions</Mono></>,
    cells: { npm: 'no', pnpm: 'yes', yarn: 'yes', bun: 'yes', nub: 'yes' },
  },
  {
    field: <><Mono>catalog:</Mono></>,
    cells: { npm: 'no', pnpm: 'yes', yarn: 'yes', bun: 'yes', nub: 'yes' },
  },
  {
    field: <><Mono>packageExtensions</Mono></>,
    cells: { npm: 'no', pnpm: 'yes', yarn: 'yes', bun: 'no', nub: 'yes' },
  },
  {
    field: <><Mono>allowScripts</Mono></>,
    cells: { npm: 'yes', pnpm: 'no', yarn: 'no', bun: 'no', nub: 'yes' },
  },
  {
    field: <><Mono>trustedDependencies</Mono></>,
    cells: { npm: 'no', pnpm: 'no', yarn: 'no', bun: 'yes', nub: 'no' },
  },
  {
    field: <><Mono>.npmrc</Mono></>,
    cells: { npm: 'yes', pnpm: 'yes', yarn: 'yes', bun: 'yes', nub: 'yes' },
  },
];

function PMMatrix() {
  const glyph = (c: Cell) =>
    c === 'yes' ? (
      <span className="text-pink">●</span>
    ) : c === 'no' ? (
      <span className="nub-code-muted opacity-45">○</span>
    ) : (
      <span className="nub-code-muted opacity-35">—</span>
    );
  return (
    <div className="nub-code-panel overflow-x-auto rounded-xl border">
      <table className="w-full border-collapse text-left font-mono text-sm">
        <thead>
          <tr className="nub-code-separator border-b">
            <th className="nub-code-muted px-4 py-3 font-normal">配置字段</th>
            {PM_COLUMNS.map((pm) => (
              <th
                key={pm}
                className={`px-4 py-3 text-center font-normal ${pm === 'nub' ? 'text-pink' : 'nub-code-muted'}`}
              >
                {pm}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {PM_MATRIX.map((row, i) => (
            <tr key={i} className="nub-code-row-border border-b last:border-0">
              <td className="nub-code-fg px-4 py-3">{row.field}</td>
              {PM_COLUMNS.map((pm) => (
                <td key={pm} className="px-4 py-3 text-center">
                  {glyph(row.cells[pm])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function HypermanagerBand() {
  return (
    <section className="border-b border-fd-border">
      <Container className="py-32 md:py-[180px]">
        <BandHeader
          command="nub install"
          title={
            <>
              比快 <span className="text-pink">5 倍</span> 的 pnpm
            </>
          }
          subhead={
            <>
              内置的 pnpm 兼容包管理器。它读取你项目已有的锁文件——{' '}
              <Mono>pnpm</Mono>、<Mono>npm</Mono> 或 <Mono>bun</Mono>——以相同格式写回，
              并且开箱即用地防御供应链攻击。由{' '}
              <a
                href="https://github.com/jdx/aube"
                target="_blank"
                rel="noopener noreferrer"
                className="text-fd-muted-foreground underline decoration-dotted decoration-fd-muted-foreground/60 underline-offset-4 hover:text-fd-foreground hover:decoration-fd-foreground"
              >
                aube
              </a>{' '}
              引擎驱动。
            </>
          }
          accent="pink"
        />

        <div className="mt-10 divide-y divide-fd-border/60">
          <Feature
            accent="pink"
            eyebrow="元包管理器"
            title="切换包管理器，保留你的锁文件。"
            body={
              <>
                Nub 自动检测你当前的包管理器，并就地更新你已有的锁文件。
                无需迁移。<Mono>package-lock.json</Mono>、<Mono>pnpm-lock.yaml</Mono> 和 <Mono>bun.lock</Mono> 已验证可往返兼容。
              </>
            }
            visual={
              <Terminal
                lines={[
                  { cmd: 'nub install', comment: 'npm  package-lock.json → in place' },
                  { cmd: 'nub install', comment: 'pnpm pnpm-lock.yaml    → in place' },
                  { cmd: 'nub install', comment: 'bun  bun.lock          → in place' },
                ]}
              />
            }
          />

          <Feature
            accent="pink"
            reverse
            eyebrow="pnpm 的直接替代"
            title={<>直接替换 <HeadingCode>pnpm</HeadingCode> 兼容</>}
            body={
              <>
                每个包管理器命令都接受 pnpm 的标志，拼写和语义相同，甚至包括工作区目录等高级功能。
                将{' '}
                <Mono>pnpm</Mono>{' '}替换为 <Mono>nub</Mono>{' '}，你的命令原样运行。
              </>
            }
            visual={
              <Terminal
                lines={[
                  { out: '# 精确锁定 · devDeps · 工作区目录' },
                  { cmd: 'nub add -E -D --save-catalog react' },
                  { cmd: 'nub install --frozen-lockfile --prefer-offline --node-linker hoisted' },
                ]}
              />
            }
          />

          <Feature
            accent="pink"
            eyebrow="安装速度"
            title="超快安装"
            body={
              <>
                与 pnpm 一样，Nub 将包文件保存在全局内容寻址存储中，并链接到{' '}<Mono>node_modules</Mono>。
                Nub 内嵌了{' '}
                <DocLink href="https://github.com/jdx/aube">aube</DocLink>，一个高度优化的
                Rust 解析器和链接器。
              </>
            }
            visual={
              <div className="nub-code-panel rounded-xl border p-6">
                {/* Source: `large` fixture (1168 packages, 81398 files), warm + frozen + offline, node_modules wiped between runs; hyperfine, 25 runs / 6 warmup, near-idle ubuntu-latest CI. Linux is the honest shared primitive: bun and nub's hoisted mode both link with per-file hardlinks there (macOS forces both onto clonefile). The hoisted row is bun's exact layout + syscall — the same-regime bar; the default row adds the O(packages) GVS relink. bun 1.3.14, pnpm 10.34.4, npm on Node 24. */}
                <p className="nub-code-muted mb-5 font-mono text-[0.7rem] uppercase tracking-[0.14em]">
                  warm frozen install · 1168 packages · Linux
                </p>
                <BenchBars
                  accent="pink"
                  max={12945}
                  unit="ms"
                  rows={[
                    { cmd: 'nub', ms: 346, us: true },
                    { cmd: 'nub (hoisted)', ms: 1461, ratio: 4.2 },
                    { cmd: 'bun', ms: 1896, ratio: 5.5 },
                    { cmd: 'pnpm', ms: 3453, ratio: 10 },
                    { cmd: 'npm', ms: 12945, ratio: 37.4 },
                  ]}
                />
                <p className="nub-code-muted mt-4 font-mono text-[0.7rem] uppercase tracking-[0.14em]">
                  ubuntu-latest · hyperfine, 25 runs ·{' '}
                  <a
                    href="https://github.com/nubjs/nub/blob/main/tests/bench/install/README.md"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="nub-code-link underline decoration-dotted underline-offset-4"
                  >
                    查看方法论 →
                  </a>
                </p>
              </div>
            }
          />

          <Feature
            accent="pink"
            reverse
            eyebrow="配置兼容性"
            title="镜像你的包管理器配置规则"
            body={
              <>
                Nub 支持所有列出的配置机制，但根据项目推断的包管理器约定来开关它们。
                没有 Nub 特定的配置文件。
              </>
            }
            visual={<PMMatrix />}
          />

          <Feature
            accent="pink"
            eyebrow="默认供应链安全"
            title="防御供应链攻击"
            body={
              <>
                防御措施开箱即用，无需配置。Nub 将依赖构建脚本视为 <Mono>deny-by-default</Mono>，
                在每次全新解析时查询 OSV 检查恶意包公告，拒绝发布信任证据减弱的版本，
                并暂缓发布不到 <Mono>minimumReleaseAge</Mono>（24 小时，与 pnpm 一致）的版本，
                以免刚被篡改的版本被拉入。
              </>
            }
            visual={
              <Terminal
                lines={[
                  { cmd: 'nub add @ledgerhq/connect-kit' },
                  { out: 'Error: refusing to add malicious package(s):', tone: 'error' },
                  { out: '  - @ledgerhq/connect-kit (MAL-2023-8697:', tone: 'error' },
                  { out: '      https://osv.dev/vulnerability/MAL-2023-8697)', tone: 'error' },
                  { out: '  ❌ code=ERR_NUB_MALICIOUS_PACKAGE', tone: 'error' },
                  { out: '' },
                  { cmd: 'nub install', comment: '丢失了来源证明的版本' },
                  { out: 'Error: trust downgrade for nanoid@3.3.14 (trustPolicy=', tone: 'error' },
                  { out: '  no-downgrade): earlier published version 3.3.7 had', tone: 'error' },
                  { out: '  provenance attestation but this version has no trust evidence', tone: 'error' },
                  { out: '  ❌ code=ERR_NUB_TRUST_DOWNGRADE', tone: 'error' },
                ]}
              />
            }
          />

          <Feature
            accent="pink"
            reverse
            eyebrow="默认拒绝构建脚本"
            title={<>构建脚本在你允许之前不会运行</>}
            body={
              <>
                安装时的 <Mono>postinstall</Mono> 脚本是大多数供应链载荷落地的地方。
                Nub 默认跳过它们，指出跳过了什么，并等待{' '}
                <Mono>nub approve-builds</Mono>。只有通过来源证明、公告和冷却期检查后，
                精选的默认信任底线才能为某个包担保。
              </>
            }
            visual={
              <Terminal
                lines={[
                  { cmd: 'nub install' },
                  {
                    out: 'WARN ignored build scripts for 1 package(s): esbuild@0.21.5.',
                    tone: 'error',
                  },
                  {
                    out: '     Run `nub approve-builds` to review and enable them.',
                  },
                  { out: '     code=WARN_NUB_IGNORED_BUILD_SCRIPTS' },
                  { out: '' },
                  { cmd: 'nub approve-builds', comment: '审查 + 允许，一次性' },
                ]}
              />
            }
          />
        </div>
      </Container>
    </section>
  );
}

function FinalCta() {
  const startPrompt = startPromptRaw;
  return (
    <section className="relative border-b border-fd-border">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            'radial-gradient(50% 60% at 50% 120%, rgba(255,93,59,0.14), transparent 70%)',
        }}
      />
      <Container className="relative py-32 text-center md:py-[180px]">
        <img
          src="/icon.svg"
          alt=""
          width={40}
          height={40}
          className="mx-auto mb-8 h-10 w-10 rounded-[12px] ring-1 ring-white/10"
        />
        <h2 className="text-balance font-display text-4xl font-medium leading-[1.05] md:text-6xl">
          Node.js 全能工具包
        </h2>
        <div className="mt-10 flex flex-col items-center gap-4">
          <InstallTabs className="mx-auto" />
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <MigrationPrompt prompt={startPrompt} />
            <ViewRepoLink />
          </div>
        </div>
      </Container>
    </section>
  );
}

/* A footer link column: a mono label + a list of internal/external links. Each
   link is a block with its own padding, so the tap target clears the 40px mark on
   a phone instead of the ~20px a bare text line gives. */
function FooterCol({ title, links }: { title: string; links: [label: string, href: string][] }) {
  const linkClass =
    'inline-flex py-1.5 text-sm text-fd-muted-foreground transition-colors hover:text-fd-foreground'
  return (
    <div>
      <p className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-fd-muted-foreground/80">
        {title}
      </p>
      <ul className="mt-3 flex flex-col">
        {links.map(([label, href]) => (
          <li key={href}>
            {href.startsWith('http') ? (
              <a href={href} className={linkClass}>
                {label}
              </a>
            ) : (
              <Link to={href} className={linkClass}>
                {label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-fd-border">
      <Container className="pb-10 pt-12 sm:pb-14 sm:pt-16">
        {/* A narrower column than the page body: on a wide screen the three
            groups read as one block instead of drifting to the far edges. */}
        <div className="mx-auto max-w-5xl">
          {/* Phone: the brand takes the full width and the two link columns sit
              side by side underneath, so the footer stays roughly two screens
              shorter than a single stacked column. */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-9 sm:grid-cols-[1.7fr_1fr_1fr] sm:gap-x-10">
            <div className="col-span-2 flex flex-col items-start gap-3 sm:col-span-1">
              <Link to="/" className="inline-flex items-center gap-2" aria-label="Nub 首页">
                <img
                  src="/icon.svg"
                  alt=""
                  width={24}
                  height={24}
                  className="size-6 rounded-[7px] ring-1 ring-fd-border"
                />
                <Wordmark />
              </Link>
              <p className="max-w-[26ch] text-sm leading-relaxed text-fd-muted-foreground">
                Node.js 全能工具包。
              </p>
            </div>
            <FooterCol
              title="资源"
              links={[
                ['文档', '/docs'],
                ['指南', '/guides'],
                ['FAQ', '/docs/faq'],
                ['GitHub', 'https://github.com/nubjs/nub'],
                ['许可证', 'https://github.com/nubjs/nub/blob/main/LICENSE'],
              ]}
            />
            <FooterCol
              title="工具包"
              links={[
                ['文件运行器', '/docs/runtime'],
                ['脚本运行器', '/docs/run'],
                ['bin 运行器', '/docs/nubx'],
                ['包管理器', '/docs/pm'],
                ['版本管理器', '/docs/node'],
                ['监听模式', '/docs/watch'],
              ]}
            />
          </div>
          <div className="mt-10 flex flex-col items-center gap-2 border-t border-fd-border pt-6 text-xs text-fd-muted-foreground sm:mt-12 sm:flex-row sm:justify-between">
            <span>© {year} Nub</span>
            <a
              href="https://github.com/nubjs/nub/blob/main/LICENSE"
              className="inline-flex items-center gap-1 transition-colors hover:text-fd-foreground"
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
                className="-translate-y-[1.5px]"
              >
                <path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
                <path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
                <path d="M7 21h10" />
                <path d="M12 3v18" />
                <path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2" />
              </svg>
              MIT
            </a>
          </div>
        </div>
      </Container>
    </footer>
  );
}
