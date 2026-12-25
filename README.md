<p align="center">
  <img src="https://nubjs.com/icon-border.svg" width="200px" align="center" alt="Nub logo" />
  <h1 align="center">Nub</h1>
  <p align="center">
    一个快速的「一体化」工具包，增强 Node.js 而非取代它
  </p>
</p>

<div align="center">
  <a href="https://nubjs.com/docs">文档</a>
  <span>&nbsp;&nbsp;•&nbsp;&nbsp;</span>
  <a href="https://github.com/nubjs/nub">GitHub</a>
  <span>&nbsp;&nbsp;•&nbsp;&nbsp;</span>
  <a href="https://x.com/colinhacks">𝕏</a>
  <br/><br/>
</div>

<p align="center">
<a href="https://github.com/nubjs/nub" rel="nofollow"><img src="https://nubjs.com/stars.svg" alt="stars"></a>
</p>



<br/>
<br/>

基于原生 `node` 构建、Bun 风格的开发体验，使用 Rust 编写。


```sh
nub index.ts             # 以 TypeScript 为首选的 Node.js 运行时
nub run dev              # 比 pnpm run 快 24 倍
nubx prisma generate     # 比 npx 快 19 倍
nub install              # 比 pnpm install 快 18 倍
nub watch src/server.ts  # 原生监听模式
nub pm shim              # 内置 Corepack 风格的垫片
nub node install 26      # Node 版本管理器
nub upgrade              # 自我更新
```

一个工具即可运行文件与脚本、安装依赖，并管理 Node 本身。没有新的运行时，没有厂商专属的 API 面，也没有锁定。

| Nub | 替代 |
|---|---|
| `nub <file>` | `node`、`tsx`、`ts-node`、`dotenv-cli` |
| `nub run <script>` | `npm run`、`pnpm run` |
| `nubx` | `npx`、`pnpm dlx / exec` |
| `nub install` | `npm`、`pnpm` |
| `nub watch` | `nodemon`、`node --watch`、`tsx watch` |
| `nub node` | `nvm`、`fnm`、`n`、`volta` |
| `nub pm` | `corepack` |

<br/>

## 安装

```sh
# macOS / Linux
curl -fsSL https://nubjs.com/install.sh | bash

# Windows (PowerShell)
irm https://nubjs.com/install.ps1 | iex

# Windows (winget)
winget install Nub.Nub

# Homebrew (macOS / Linux)
brew install nub

# Nix (flakes)
nix run github:nubjs/nub

# mise
mise use -g nub

# 或通过 npm（pnpm / yarn global add 同样可行）
npm install -g @nubjs/nub
```

> [!NOTE]
> 从旧的 `nubjs/tap` 安装切换到核心 formula 前，需要先卸载一次：
>
> ```sh
> brew uninstall nubjs/tap/nub && brew untap nubjs/tap && brew install nub
> ```

对于 GitHub Actions，请使用 [`nubjs/setup-nub`](https://github.com/nubjs/setup-nub) 替代 `actions/setup-node`。两者一对一兼容。

```diff
- - uses: actions/setup-node@v4
+ - uses: nubjs/setup-nub@v0
```

<br/>

## 文件运行器 — `nub <file>`

运行一个文件。支持 `.js`、`.ts`、`.mjs`、`.cjs`、`.mts`、`.cts`、`.jsx` 和 `.tsx`。与 `node` 标志对齐、变量对齐式无缝兼容（主要通过透传实现）。

```sh
nub index.ts             # TypeScript、JSX，无需构建步骤
nub --watch app.ts       # 同路径，变更即重启
```

它用 Bun/Deno 的一些最佳特性增强了原生 Node：

- 🦆 完整的 TypeScript 支持，包括 `enum`、`namespace`
- 🧭 对 TypeScript 友好的解析：无扩展名导入、`tsconfig.json#paths`
- ⚛️ JSX / TSX
- 🎂 装饰器与 `emitDecoratorMetadata`
- 🆕 现代语法如 `using`（必要时在转译器中降级）
- 🔐 自动加载 `.env*` —— 与 Next.js/Vite 一致
- 🗂️ 内置常见数据格式加载器 —— `.yaml`、`.toml`、`.jsonc`、`.json5`、`.txt`
- 🌐 对 `Temporal`、`Worker`、`URLPattern` 的 Polyfill（按需）
- 🔥 解除实验性特性的标志限制，如 `node:sqlite`、`vm.Module`、`localStorage`、`WebSocket`、`EventSource`
- ⚡ 启动比 `tsx` 快 2.9 倍

> **原理** —— Nub 利用了 Deno 和 Bun 诞生时基本还不存在的 Node 扩展面：
>
> - [`--import`](https://nodejs.org/api/cli.html#--importmodule)/[`--require`](https://nodejs.org/api/cli.html#-r---require-module) 预加载
> - [`module.registerHooks()`](https://nodejs.org/api/module.html#moduleregisterhooksoptions) 用于转译与解析
> - [N-API 原生插件](https://nodejs.org/api/n-api.html)：Nub 内嵌了 [oxc](https://oxc.rs/) 用于预转译


### Node 供给

当你用 nub 运行文件时，它会推断项目期望的 Node 版本，并在需要时自动安装。它按优先级遵循：

- `NODE_EXECUTABLE`（覆盖）
- `package.json#devEngines`
- `.node-version`
- `.nvmrc`
- `package.json#engines`

该解析出的 Node 版本会被安装，并以它（连同 Nub 的增强）执行你的文件。

```sh
$ echo 26 > .node-version
$ nub hello.ts
Using Node.js 26.3.0 (resolved from .node-version)
Installed in 9.8s
Hello world!
```

### 现代 API

在 Nub 下现代 API 开箱即用。Node.js 的实验性 API 解除标志限制，其他则自动提供 polyfill（例如 Node 25 及更早版本的 `Temporal`），还有的会在转译器中降级（`using`）。

| API | 方式 |
|---|---|
| [`Temporal`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal) | Node 26 以下 polyfill，以上原生 |
| [`URLPattern`](https://developer.mozilla.org/en-US/docs/Web/API/URLPattern) | Node 24 以下 polyfill，以上原生 |
| [`RegExp.escape`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/escape) | Node 24 以下 polyfill，以上原生 |
| [`Error.isError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error/isError) | Node 24 以下 polyfill，以上原生 |
| [`Promise.try`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/try) | Node 24 以下 polyfill，以上原生 |
| [`Float16Array`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Float16Array) | Node 24 以下 polyfill，以上原生 |
| [`navigator.locks`](https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API) | Node 24.5 以下 polyfill，以上原生 |
| [`reportError`](https://developer.mozilla.org/en-US/docs/Web/API/Window/reportError) | polyfill |
| [`vm.Module`](https://nodejs.org/api/vm.html#class-vmmodule) | 解除标志限制 |
| [`Wasm module imports`](https://nodejs.org/api/esm.html#wasm-modules) | Node 24.5 以下（22.x 线的 22.19）解除标志限制，以上原生 |
| [`WebSocket`](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket) | Node 20.10 起解除标志限制，Node 22 起原生 |
| [`EventSource`](https://developer.mozilla.org/en-US/docs/Web/API/EventSource) | Node 20.18 起解除标志限制，以上原生 |
| [`node:sqlite`](https://nodejs.org/api/sqlite.html) | Node 22.5 起解除标志限制，Node 22.13 起原生 |
| [`addon imports`](https://nodejs.org/api/esm.html#node-addons) | Node 22.20 起解除标志限制，永远不会原生 |

### 监听模式

由解析出的依赖图，加上那些仍会使运行失效的图外文件驱动的重启式变更监听 —— 无需维护 glob 列表：

```sh
nub watch src/server.ts
nub --watch src/server.ts   # 同路径
```

- 👀 自动追踪解析出的依赖图
- 🧷 同时监听图外失效器 —— `.env*`、`tsconfig.json` 的 extends 链、`package.json`
- ⚙️ 运行在 Node 自己的 `--watch` 引擎上，默认保留输出

查看 [完整运行时文档 👉](https://nubjs.com/docs/runtime)。

<br/>

## 脚本运行器 — `nub run`

`npm run` 和 `pnpm run` 的无缝替代品。该运行器是一个没有自身 JavaScript 启动开销的 Rust 二进制文件，因此派发一个已预热脚本比 `pnpm run` 快约 24 倍：

```sh
nub run build
nub run -r --filter "@org/*" test     # 支持 --filter
```

与现有的基于 JavaScript 的脚本运行器相比，它很快。

| 命令 | 耗时 | 相对 |
|---|---|---|
| `nub run` | 14.7 ms | — |
| `npm run` | 329.9 ms | 22× |
| `pnpm run` | 442.7 ms | 30× |

> 脚本派发 · 已预热 · 运行 50 次 · macOS — [查看基准测试](https://github.com/nubjs/nub/tree/main/tests/bench/script-runner)

- 🚀 感觉瞬时 —— 14ms 对比 npm/pnpm 可感知的 300ms+ 延迟
- 🔁 完整的生命周期支持 —— `pre`/`post` 钩子与完整的 `npm_*` 环境
- 🧰 本地 `node_modules/.bin` 在 `PATH` 上，参数无需 `--` 分隔符即可转发
- 🗃️ 完整的 pnpm 工作区能力 —— `-r`、`--filter`、`--parallel`、`--workspace-concurrency`、`--resume-from`、`--stream`
- 🎯 pnpm 的 `--filter` 语法原样支持 —— 图选择器（`...@org/web`）与变更筛选选择器（`[main]`）

查看 [完整脚本运行器文档 👉](https://nubjs.com/docs/run)。

<br/>

## 包运行器 — `nubx` / `nub dlx`

`npx` 与 `pnpm dlx` 的无缝替代品。本地优先，并带有下载即执行的 registry 回退（与 `npx` 相同）。消除了 `npx` 和 `pnpm` 这类基于 JavaScript 的工具所付出的「二次 Node.js 派生」性能损耗。

```sh
nubx eslint . --fix
nubx -y cowsay@1.5.0 "hi"   # 从 registry 获取（通过 -y 自动批准）
```

| 命令 | 耗时 | 相对 |
|---|---|---|
| `nubx esbuild --version` | 11 ms | — |
| `pnpm exec esbuild --version` | 191 ms | 17× |
| `npx esbuild --version` | 226 ms | 19× |

> esbuild --version · macOS — [查看基准测试](https://github.com/nubjs/nub/tree/main/tests/bench/bin-runner)

- ⚡ 运行本地 bin 比 `npx` 快约 19 倍，包装器中无 Node
- 🔎 无论哪个包管理器安装，都能解析 `node_modules/.bin`
- 🌐 未安装 bin 的 registry 回退 —— 获取、运行、然后丢弃
- 🧩 完整的 `pnpm exec` / `pnpm dlx` 标志对等，包含 shell 模式
- 🪜 沿解析链查找 —— 成员 `.bin`、然后工作区根、再往上追溯

查看 [完整包运行器文档 👉](https://nubjs.com/docs/nubx)。

## 统一运行器 — `nubr`

把上面的三个运行器收进一个名字：文件、`package.json` 脚本或已安装的 bin，按最具体者优先解析。安装脚本会把它和 `nub` 一起放到 `PATH` 上，[`@nubjs/runner`](https://www.npmjs.com/package/@nubjs/runner) 则为无法安装二进制文件的项目提供同一个命令。

```sh
nubr app.ts        # 一个文件
nubr build         # 一个 package.json 脚本
nubr vitest run    # node_modules/.bin 里已安装的条目
```

查看 [统一运行器文档 👉](https://nubjs.com/docs/standalone)。

<br/>

## 包管理器 — `nub install`

Nub 是一个由 [Aube](https://github.com/jdx/aube) 引擎驱动的包管理器。CLI 在标志层面与 `pnpm` 兼容以便延续肌肉记忆，但

```sh
nub install
nub ci
nub add -E -D --save-catalog react
nub remove lodash
nub update
nub dedupe
```

它很快 —— 避免了基于 JS 的包管理器带来的每次命令的 Node.js 启动延迟。

| 工具 | 耗时 | 相对 |
|---|---|---|
| `nub` | 171 ms | — |
| `bun` | 686 ms | 4.0× |
| `pnpm` | 3193 ms | 18.7× |
| `npm` | 5316 ms | 31.1× |

> 已预热冻结安装 · TanStack Start · 313 个依赖 · macOS — [查看基准测试](https://github.com/nubjs/nub/tree/main/tests/bench/install)

### 安全性

- 🛡️ 默认阻止 postinstall 脚本
- 🦠 默认在解析期间检查 [osv.dev](https://osv.dev) 以发现已知恶意的包版本
- 🔻 默认拒绝来源（provenance）降级
- ⏳ 默认 24 小时的 `minimumReleaseAge`（最短发布年龄）

### 兼容性

当你在项目内运行 `nub install` 时，它会检测*现有*的包管理器（基于你的 `package.json#packageManager` 或任何检测到的 lockfile）。随后它会以**兼容模式**运行，遵循该包管理器的配置文件与环境变量。

在每种现有包管理器下，Nub 只读取该工具品牌化的配置，不读其他；中性的 `.npmrc` 级联与 `npm_config_*` 在每种模式下都会被读取。

| 现有包管理器 | 读取的配置 |
|---|---|
| **npm** | `package-lock.json`、`.npmrc`、`overrides`、`workspaces`、`engines`/`os`/`cpu`/`libc` |
| **pnpm** | `pnpm-lock.yaml`、`pnpm-workspace.yaml`、`.pnpmfile.cjs`、`package.json#pnpm`、`resolutions`、`catalog:`、`.npmrc` |
| **Yarn**（只读） | `yarn.lock`、`.yarnrc.yml` / `.yarnrc` 子集、`YARN_*`、`resolutions`、`packageExtensions`、`.npmrc` |
| **Bun** | `bun.lock`、`bunfig.toml` 的 `[install]`、`trustedDependencies`、`overrides`、`patchedDependencies`、`catalog:`、`.npmrc` |
| **Nub** | 仅中性 —— `.npmrc`、`npm_config_*`、`overrides` / `resolutions` / `catalog` / `workspaces` |

查看 [完整包管理器文档 👉](https://nubjs.com/docs/install#config-it-reads)。

<br/>

## 包元管理器 — `nub pm`

Corepack 的工作，用原生 Rust 实现：供给并运行你的项目锁定的确切 pnpm / npm / yarn：

```sh
nub pm shim              # 注册全局垫片（Corepack 风格）
```

像 `corepack enable` 一样，这会为 `npm`、`yarn` 和 `pnpm` 注册全局垫片。当你在文件系统的任何位置使用这些垫片别名运行命令时，垫片会：

- 检测项目中使用的版本
- 必要时安装该版本
- 使用正确的版本运行命令

Nub 提供此功能，是为了方便那些希望保留当前包管理器的用户。Corepack 本身已在 v25 中从 Node 中[解绑](https://github.com/nodejs/nodejs.org/issues/7555)。

查看 [完整 `nub pm` 文档 👉](https://nubjs.com/docs/pm)。

<br/>

## Node 版本管理器 — `nub node`

虽然 Node.js 版本一般会在需要时自动安装并缓存，你也可以手动管理版本。

```sh
$ nub node -h
nub node — 管理 Node 版本

用法: nub node <command>

命令:
  which                    打印解析出的 Node 二进制路径（原因 → stderr）
  install [<version>...]   将版本供给到 nub 的缓存中
  ls                       列出 nub 缓存中的版本
  uninstall <version>      从 nub 的缓存中移除一个版本
  pin <version>            写入项目的 Node 版本锁定
```

查看 [完整 `nub node` 文档 👉](https://nubjs.com/docs/node)。

<br/>

## 许可证

MIT

> <p align="center">
>  <em>⭐️ 如果你读到了这里，不妨给这个仓库点个星 :) ⭐️</em>
> </p>
