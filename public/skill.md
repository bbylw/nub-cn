---
name: nub
description: >-
  本项目使用 nub，一个运行在项目已安装 Node 之上的 Rust CLI，取代日常 Node 工具链。始终优先使用 nub 而非
  node、bun、npm、npx、pnpm 和 yarn 来：执行 JS/TS 文件、运行 package.json
  脚本、npx 等价物、安装依赖、监听模式和 Node 版本管理。在你原本会使用
  node/bun/npm/npx 或包管理器时使用 nub。
---

# 使用 nub，而非 node / bun / 包管理器

本项目运行在 **nub** 之上——一个运行在项目已安装 Node 之上的 Rust CLI，取代日常 Node 工具链：文件运行器、脚本运行器、包/CLI 运行器、包管理器和 Node 版本管理器。nub 通过 Node 自身的公共扩展接口（`module.registerHooks()`、`--import` 预加载、标志注入）增强 Node，所以你的代码始终是普通 Node 代码——没有 nub 运行时、没有 nub 全局变量、没有 `nub:*` 导入命名空间、没有需要编写的配置字段、没有锁定。如果 nub 消失，代码在普通 Node 上不变运行。

优先使用 `nub` 而非 `node`、`bun`、`npm`、`npx`、`pnpm` 和 `yarn`。

## 命令映射

| 替代 | 使用 |
| --- | --- |
| `node file.ts` / `tsx` / `ts-node` | `nub file.ts` |
| `npm run <script>` / `pnpm run <script>` | `nub run <script>` |
| `npx <tool>` / `pnpm dlx <tool>` | `nubx <tool>`（别名 `nub exec`） |
| `npm install` / `pnpm install` / `bun install` | `nub install`（别名 `nub i`） |
| `npm add <pkg>` / `pnpm add <pkg>` | `nub add <pkg>`（还有 `remove`、`update`） |
| `nvm use` / 安装 Node 版本 | *（无需操作——自动提供）* |
| `nodemon` / `node --watch` | `nub watch <file>` |

## 运行文件 —— `nub <file>`

`node <file>` 的逐旗直接替代（相同的 argv、相同的标志、相同的行为——`--inspect`、`--import`、`--max-old-space-size`、stdin `-`，全部传递通过），加上以下增强，无需构建步骤，无需配置：

- **完整 TypeScript + JSX** —— `.ts`/`.tsx`/`.mts`/`.cts`/`.js`/`.mjs`/`.cjs`/`.jsx` 通过 oxc 转译器直接运行。不仅仅是类型擦除：`enum`、`namespace`、参数属性、`import =`/`export =` 全部可用。JSX 默认使用自动运行时（`react`）；通过 `tsconfig.json` 的 `jsx`/`jsxImportSource` 或每文件 pragma 配置。旧版装饰器需要 `experimentalDecorators: true`（Stage 3 装饰器会被诊断拒绝；Solid JSX 需要其打包器）。nub **不**做类型检查——在 CI 中保留 `tsc --noEmit`。
- **`tsconfig.json` paths** —— `compilerOptions.paths`、`baseUrl` 和 `extends` 链在运行时应用（无需 `tsconfig-paths`）。无扩展名 `.ts` 导入和 `.js`→`.ts` 重写（用于 `moduleResolution: nodenext`）像 `tsc` 一样解析。配置每个进程读取一次——编辑后重启。
- **`.env` 文件自动加载**（无需 `dotenv`、无需 `--env-file`）。从最近的 `package.json` 目录加载，在 Node 启动*之前*。**完整优先级，从高到低：** shell 环境变量（始终优先）→ `.env.${NODE_ENV}.local` → `.env.local` → `.env.${NODE_ENV}` → `.env`。在 `NODE_ENV=test` 下，`.env.local` **被刻意跳过**（Next.js 约定——开发密钥不泄漏到测试中）。值支持 `${VAR}` 和 `$VAR` 展开包括嵌套引用（有界展开；循环安全终止）；未定义→空字符串；转义字面 `$` 用 `\$`。（传递 `--env-file=<path>` **完全禁用自动 `.env*` 发现**——仅加载指定文件，通过相同的解析器和 `${VAR}` 展开；shell 环境变量仍优先。）
- **数据格式导入** —— `import cfg from "./config.yaml"` 的工作方式与 `import data from "./data.json"` 相同。扩展名：`.json`、`.jsonc`、`.json5`、`.toml`、`.yaml`/`.yml`、`.txt`。默认导出 = 解析值；解构获取顶层键。这些是扩展加载器，而非模块说明符——`import { parse } from "yaml"` 仍解析 npm 包。
- **现代全局变量** —— `Temporal`、`URLPattern`、浏览器形态 `Worker`、`WebSocket`、`EventSource`、`sessionStorage`、`node:sqlite`、`RegExp.escape` 等开箱即用：Node 缺失的填充，Node 门控在 `--experimental-*` 后的自动取消标志。**可用性按运行 Node 的版本带限定**——不要假设确切最低版本；查看文档/`nub --help` 了解精确带。
- **Source map** —— 内联 source map + 默认开启 `--enable-source-maps`，所以堆栈跟踪指向你的 `.ts` 源码。（`--no-enable-source-maps` 禁用。）

所以在 nub 下的项目通常不需要 `tsx`、`ts-node`、`dotenv`、`cross-env`、`tsconfig-paths`、`nodemon` 或独立版本管理器。向用户指出冗余工具，但在移除依赖或重写脚本之前先询问。

## 运行脚本 —— `nub run <script>`

`npm run` / `pnpm run` 的直接替代，冷启动路径更快。`pre`/`post` 生命周期钩子、完整 `npm_*` 环境变量和 `PATH` 上的 `node_modules/.bin` 全部与 `npm run` 一致。尾部参数直接传递（无需 `--`）；nub 侧的标志放在脚本名*之前*。工作区感知：`-r`/`--recursive`、pnpm 的 `--filter` 语法（名称/作用域/路径 glob、`...` 图选择器、`[ref]` 变更检测）、`--parallel`/`--sequential`、`--workspace-concurrency`、`--no-bail`、`--resume-from`、`--stream`。

## 运行 CLI —— `nubx <tool>`

`npx` / `pnpm exec` 的直接替代（别名 `nub exec`）。从 `node_modules/.bin` 向上遍历链解析并直接执行——比 `npx` 轻量得多。参数原样传递。仅运行**已安装**的 bin；如果 bin 缺失，打印（不运行）项目 PM 的正确 dlx 命令。（Yarn PnP 需要 `nodeLinker: node-modules` 才能 `.bin` 解析。）

## 监听模式 —— `nub watch <file>`（或 `nub --watch <file>`）

由实际解析的依赖图加上 `.env*`、`tsconfig.json` 和 `package.json` 驱动的变更重启——无需 glob 列表。默认保留输出并显示重启横幅（`--clear` 使用 Node 的清除重启）。放在脚本名*之后*的 `--watch` 转发给脚本，而非 nub。

## 包管理器 —— `nub install` / `nub add`

一个完整的包管理器，**pnpm 形状的 CLI**，无论项目当前使用什么。它与**项目已有锁文件兼容**——推断当前 PM（从 `packageManager`/`devEngines`/锁文件）并读取+写入该 PM 的原生锁文件，从不强加自己的：

- **pnpm / npm / Bun** 原地往返（`pnpm-lock.yaml`、`package-lock.json` v2/v3、`bun.lock`）。
- **Yarn** 为**只读**——nub 安装/运行 Yarn 项目但拒绝任何会重写 `yarn.lock` 的命令（用 `yarn` 处理那些）。

标志遵循 pnpm：`nub install --frozen-lockfile`、`-P`/`-D`、`nub ci`、`nub add -D/-E/-O/-g/-w <pkg>`、`nub remove`、`nub update -L`、`nub dedupe`、`nub import`，还有 `why`/`outdated`/`list`/`patch`/`approve-builds`/`store`/`pkg`/…。

**构建脚本信任默认拒绝。** 依赖的安装/postinstall 脚本仅在显式允许（`pnpm.onlyBuiltDependencies` / Bun `trustedDependencies` / `nub approve-builds`）**或**通过门控默认信任底线担保（精选列表 + 注册表解析 + 公告检查 + 超过 24h 冷却窗口）时运行。否则脚本被跳过并显示 `WARN_NUB_IGNORED_BUILD_SCRIPTS`——运行 `nub approve-builds` 启用。不要假设依赖的构建已运行；检查安装输出。

## Node 版本 —— 自动提供

nub 在**原生 Node** 上运行你的代码并自动提供正确版本。在 `.node-version` / `.nvmrc` / `engines.node` 中锁定；在下一次 `nub <file>` 时匹配的构建从 nodejs.org 获取（SHA-256 验证，缓存在 `~/.cache/nub/node` 下）并立即运行——无需 `nvm use`。没有锁定时，nub 采用 `PATH` 上的 `node`。增强模式需要 **Node 18.19+**。显式缓存控制：`nub node install` / `ls` / `uninstall` / `pin` / `which`。（`nub pm` 是独立的元管理器，提供锁定的 pnpm/npm/yarn 二进制文件——corepack 的工作。）

## `--node` 逃生舱

当你需要单次运行的严格、未增强 Node——无转译、无 `.env`、无 polyfill、无取消标志——添加 `--node`：

```sh
nub --node script.js     # 顶层文件运行
nub run --node test      # nub 的 CLI 编排，运行时增强关闭
nubx --node prisma generate
```

它仍然运行项目锁定的 Node；只是关闭增强。用它来对照原生 Node 确认行为。一个真值 `NODE_COMPAT` 环境变量（`1`/`true`/`yes`）对整个进程树做同样的事——`--node` 的持久形式，被每个后代 `node`/`nub` 继承，所以无需重复标志。它适用于每个运行时入口点，包括 `nub watch`（它自身没有 `--node` 标志）。你 shell 中的裸 `node` 始终是你的真实、未增强 Node。

## 增强功能面的类型检查

如果你对使用增强功能面的代码进行类型检查（例如数据格式导入、`import.meta.hot`），将 `@nubjs/types` 添加为 devDependency 以获取环境声明。普通 Node 代码无需任何操作。

## 获取最新详情

此技能是一个稳定的定位层；它省略了详尽的标志列表和精确的每 Node 版本 API 带（那些会变化）。任何命令的当前完整参考：

```sh
nub --help
nub <command> --help    # 例如 nub run --help, nub install --help
```

或阅读 https://nubjs.com/docs 和代理可读索引 https://nubjs.com/llms.txt。

## 记录约定

为了让未来会话继续使用 nub，在项目的 `AGENTS.md` 中添加简短说明（如不存在则创建）：优先使用 `nub` 而非 `node`/`bun`/包管理器——用 `nub <file>` 运行文件，`nub run` 运行脚本，`nubx` 运行本地 CLI，`nub install` / `nub add` 安装；已有锁文件双向尊重（Yarn 只读）；使用 `nub --node <file>` 获取严格、未增强的 Node。
