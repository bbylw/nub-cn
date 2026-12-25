# 在本项目中采用 Nub

你是一个 AI 编程代理。本指南引导你在此项目中采用 **Nub** —— 一个运行在用户已安装的 Node.js 之上的 Rust CLI，取代日常 Node 工具链：文件运行器、脚本运行器、包/CLI 运行器、包管理器和 Node 版本管理器。

你的任务分三步，按顺序执行：

1. **调查**这个项目（只读），并了解 Nub 的功能面。
2. **提出计划** —— 一组相互独立、可选加入的步骤，每一步对应 Nub 在这里替代的一项东西，并说明它如何简化项目。
3. **只实现用户选中的步骤。** 未经批准不执行任何安装、编辑或删除操作；只有阅读是你无需询问就能做的事。

## Nub 是什么，以及它为何存在

日常 Node 工具链是碎片化的。一个典型项目为每项工作引入一个单独的工具或依赖：

- 一个 TypeScript 运行器（`tsx`、`ts-node`），用于无构建步骤地运行 `.ts`
- `dotenv`，用于加载 `.env`
- `nodemon`，用于变更时重启
- 一个 Node 版本管理器（`nvm`、`fnm`、`corepack`），用于固定并提供 Node
- 一个包管理器 CLI（npm、pnpm、Yarn、Bun）

Deno 和 Bun 通过重新实现运行时来回应这种碎片化：一个内置 TypeScript、环境变量加载和包管理器的快速二进制文件。这确实带来了很好的开发体验，但重新实现的运行时与 Node 是不同的运行时——它可能与 Node 的行为产生分歧，项目也可能在依赖假设真实 Node 的地方遇到生态或兼容性缺口。

Nub 走的是相反的路。它不重新实现 Node —— 而是通过 Node 自身的扩展面（`--import` 预加载、`module.registerHooks`、N-API 原生插件、V8 标志注入）**增强用户真实安装的 Node**。结果是同样整合的开发体验——TypeScript 和 JSX 直接运行，`.env` 自动加载，文件 / 脚本 / 本地 CLI / 包都跑得很快，正确的 Node 版本按需提供——但交付在真实的 Node 上，而不是它的替代品上。

因为增强而非重新实现，随之而来有两个特性：

- **没有重新实现带来的分歧。** 代码逐字节运行在用户实际的 Node 上。Nub 的每一项行为，用户都可以通过 `module.register` / `--import` 预加载 / npm 插件自行安装，因此不存在会与 Node 失同步的独立运行时。
- **零锁定。** Nub 不添加全局变量、不添加 `nub:` 导入命名空间、没有需要编写的配置字段。如果移除 Nub，项目的代码在普通 Node 上原样运行。

Nub **不**做类型检查——那仍然交给 `tsc`。

## 1. 安装 CLI

先检查是否已经安装：

```sh
nub --version
```

如果打印出版本号，进入第 2 步。如果没有找到，告诉用户你想安装 Nub 并展示安装方式——在用户同意后，运行以下之一：

```sh
# macOS / Linux
curl -fsSL https://nubjs.com/install.sh | bash
# Windows (PowerShell)
irm https://nubjs.com/install.ps1 | iex
# Homebrew (macOS / Linux)
brew install nub
# mise
mise use -g nub
# 或通过任意包管理器
npm install -g @nubjs/nub
```

Nub 以独立 CLI 形式安装——它不碰项目、不修改 Node、也不添加项目依赖。之后卸载用 `npm uninstall -g @nubjs/nub`（或删除 `~/.nub`）。

## 2. 了解功能面

命令速查表——每一行都是直接替代品，且都不会改变项目里的任何东西：

| 替代 | 使用 | 说明 |
| --- | --- | --- |
| `node file.js` / `node file.ts` | `nub file.ts` | 直接运行 TypeScript 和 JSX——无需构建步骤；遵循 tsconfig paths 与 `.env` |
| `npm run <script>` / `pnpm run <script>` | `nub run <script>` | 同样的脚本，更快的派发；尾部标志原样传递 |
| `npx <tool>` / `pnpm dlx <tool>` | `nubx <tool>` | 运行项目本地 CLI；缺失时临时获取（也有 `nub exec` / `nub dlx`） |
| `npm install` / `pnpm install` / `bun install` | `nub install` | 读写项目已有的锁文件 |
| `npm install <pkg>` | `nub add <pkg>` | 还有 `nub remove` / `nub update` |
| `nodemon file.ts` | `nub watch file.ts` | 变更时重启 |
| `npm init` / `npm create` | `nub init` | TypeScript 优先的项目脚手架 |
| `nvm use` / 安装 Node 版本 | *（无需操作）* | 固定的 Node 会自动提供 |
| 普通、未增强的 Node | `nub --node <file>` | 无转译、无 `.env` —— 在项目固定版本上的原生 Node |

提出改动时请记住两个事实：

**项目的包管理器和锁文件保持不变。** Nub 的包管理器命令是 pnpm 形态的 CLI，但与项目当前使用的工具**锁文件兼容**——Nub 推断现任者（npm / pnpm / Bun / Yarn）并读*写*该 PM 的原生锁文件，从不强加自己的。pnpm、npm 和 Bun 原地往返；Yarn 为只读（Nub 安装并运行 Yarn 项目，但不会重写 `yarn.lock`）。因此无论包管理器是什么，`nub install` / `nub add` / `nub remove` 在这里都是安全的，也没有任何东西需要迁移——**绝不要建议切换项目的包管理器或锁文件格式。**

**Node 版本是自动的。** 在 `.node-version` / `.nvmrc` / `engines.node` 中固定版本，匹配的构建会在下一次 `nub <file>` 时从 nodejs.org 获取（校验和验证、缓存）并使用——无需 `nvm use`，无需 corepack。没有固定时，Nub 使用 `PATH` 上的 `node`。

### 文档

Nub 离线内置完整文档：

```sh
nub agent docs                   # 用法 + 目录
nub agent docs --page /docs/run  # 任意页面的完整 markdown
nub agent docs --list            # 仅页面列表
```

同样的页面在线可读（代理可读索引：https://nubjs.com/llms.txt；`nub <command> --help` 是始终最新的逐命令参考）：

- [介绍](https://nubjs.com/docs)
- 运行器 —— [脚本运行器](https://nubjs.com/docs/run)、[bin 运行器](https://nubjs.com/docs/nubx)、[监听模式](https://nubjs.com/docs/watch)
- 运行时 —— [概览](https://nubjs.com/docs/runtime)、[TypeScript](https://nubjs.com/docs/runtime/typescript)、[JSX](https://nubjs.com/docs/runtime/jsx)、[环境变量文件](https://nubjs.com/docs/runtime/env)、[模块解析](https://nubjs.com/docs/runtime/resolution)、[加载器](https://nubjs.com/docs/runtime/loaders)、[装饰器](https://nubjs.com/docs/runtime/decorators)、[调试](https://nubjs.com/docs/runtime/debugging)、[Web Storage](https://nubjs.com/docs/runtime/web-storage)、[Web Workers](https://nubjs.com/docs/runtime/workers)
- 包管理器 —— [概览](https://nubjs.com/docs/install)、[npm](https://nubjs.com/docs/install/npm)、[pnpm](https://nubjs.com/docs/install/pnpm)、[Bun](https://nubjs.com/docs/install/bun)、[Yarn](https://nubjs.com/docs/install/yarn)、[虚拟存储](https://nubjs.com/docs/install/virtual-store)、[元管理器](https://nubjs.com/docs/pm)
- 工具链 —— [Node 管理器](https://nubjs.com/docs/node)、[创建项目](https://nubjs.com/docs/init)、[插件](https://nubjs.com/docs/plugins)、[部署](https://nubjs.com/docs/deployment)、[常见问题](https://nubjs.com/docs/faq)

## 3. 调查项目

对项目做一轮只读检查——依赖、`package.json` 脚本、TypeScript 运行器、环境变量加载、监听工具、CI 工作流，以及 Node 版本 / 包管理器设置。不要做任何编辑。你要找的是 Nub 能使其变得冗余的各类工具。按类别匹配——列出的包名是代表而非穷举：

| 工具链类别 | 查找 | 被谁取代 |
| --- | --- | --- |
| TypeScript 运行器 | `tsx`、`ts-node`、`ts-node-dev`、`esbuild-register`、`@swc-node/register` | `nub <file>` 直接运行 TypeScript |
| 先构建再运行的脚本 | 形如 `tsc && node dist/…` 的脚本体 | `nub <file>` —— 运行无需构建步骤 |
| 环境变量文件加载 | `dotenv`、`dotenv-cli`、`dotenv-expand`、`env-cmd`；`import "dotenv/config"`、`-r dotenv/config` | `.env` / `.env.${NODE_ENV}` 自动加载，并展开 `${VAR}` |
| 跨平台环境变量 | 脚本体中的 `cross-env` | Nub 的脚本运行器 + 环境变量加载 |
| 监听并重启 | `nodemon`、`tsx watch`、`ts-node-dev` | `nub watch <file>` |
| 脚本编排 | `npm-run-all` / `npm-run-all2`（`run-p`、`run-s`） | `nub run "/^build:/"` 并发运行匹配脚本；加 `--workspace-concurrency 1` 串行 |
| 路径别名 | `tsconfig-paths`、`-r tsconfig-paths/register` | `tsconfig.json#paths` 在运行时应用 |
| bin 运行器 | `npx`、`pnpm dlx` / `pnpm exec`、`yarn dlx`、`bunx` | `nubx <tool>` |
| 包管理器包装器 | `ni` / `@antfu/ni` | Nub 直接驱动现任 PM 的锁文件 |
| 包补丁 | `patch-package` 及其 `postinstall` 钩子 | `nub patch` / `nub patch-commit` —— 但补丁仅在 `nub install` 时生效，所以队友和 CI 必须通过 Nub 安装 |
| Node 版本管理器 | `nvm`、`fnm`、`n`、`volta`；README 中的「安装 Node / nvm use」步骤 | 仅靠固定（`.node-version` / `engines.node`）即可提供正确的 Node |
| 包管理器供给 | corepack、安装或 CI 中的 `corepack enable` | `nub pm` |
| CI Node 设置 | `actions/setup-node`（及其缓存配置） | `nubjs/setup-nub` 安装 Nub、预热固定的 Node 并缓存存储 |

其中一些可能仍在代码中被引用（例如显式的 `import "dotenv/config"`）——只有没有任何引用后移除依赖才是安全的，所以记下你的计划需要更新的引用。

**从 Bun 过来？** 如果项目运行在 Bun *运行时* 上（代码调用 `Bun.*` API，脚本调用 `bun run`），这次迁移就比清理依赖大得多——请引导用户查看专门的迁移指南 https://nubjs.com/guides/bun-to-nub ，并提出按它执行。仅仅把 Bun 当作包管理器使用的项目完全不需要迁移：Nub 会原地往返 `bun.lock`。

## 4. 提出计划 —— 可选步骤菜单

把你发现的东西呈现为一组**相互独立、可选加入的步骤**，每一步用一行说明它移除了什么或简化了什么。然后让用户选择要应用哪些。如果你的宿主有支持多选的交互式提问工具，就用它；否则把步骤列为带字母的选项，询问要应用哪些。只做一轮选择——不要为每个步骤单独开一次确认对话。

菜单因项目而异，但通常来自：

- **安装 Nub agent 技能**（见第 6 步），让未来的会话自动使用 Nub。
- **移除 TypeScript 运行器** —— 从 devDependencies 中删除 `tsx` / `ts-node`（或它们的注册钩子同类），并合并那些仅为运行代码而存在的 `tsc && node dist/…` 脚本。
- **移除 dotenv** —— 删除依赖及其 `import "dotenv/config"` 引用；`.env` 会自动加载。
- **移除 nodemon** —— 替换为 Nub 的监听模式。
- **移除 `cross-env` / `tsconfig-paths`** —— 已被运行时取代。
- **移除 `npm-run-all`** —— 用 Nub 的正则脚本选择器替换 `run-p` / `run-s` 调用。
- **迁移 `patch-package`** —— 用 `nub patch` 重新编写补丁，然后删除依赖及其 `postinstall` 钩子。说明这个约束：补丁仅在 `nub install` 时生效，因此这一步会让团队和 CI 都通过 Nub 安装。
- **退役 Node 版本管理器** —— 确保存在固定（`.node-version` / `engines.node`），然后从文档和 CI 中删除 `nvm` / `fnm` / corepack 设置。
- **替换 CI 的 Node 设置** —— 在 GitHub 工作流中用 `nubjs/setup-nub` 替换 `actions/setup-node`。
- **更新 `package.json` 脚本** —— 在能简化脚本体之处改由 Nub 执行。

用户没有选中的东西就保持原样——每一步都是可选的，即使一个都不应用，日常用 Nub 执行命令也完全正常。

## 5. 实现选中的步骤

只处理已批准的步骤，以小而可回滚的增量进行，并在每一步之后确认项目仍能运行（`nub run <script>`、测试套件）。未选中的项直接跳过，不做评论。

## 6. agent 技能

如果用户选择加入，安装 Nub 技能，让未来的会话无需重读本指南就能继续使用 Nub。优先**全局（用户级）安装**——它覆盖所有项目且不碰当前项目：

```sh
npx skills add nubjs/nub --skill nub -g
```

只有用户偏好项目级安装时才去掉 `-g`。如果技能安装器不可用，从 https://nubjs.com/skill.md 获取同一份技能文档，并按你自己的 agent 的技能或规则约定写入。该技能纯粹是增量添加：不修改项目源码、不添加依赖。如果已存在等效的 Nub 技能或规则，跳过这一步。

## 注意事项

- 使用 `nub <file>` 时，TypeScript、JSX、`tsconfig.json#paths`、`.env` 加载以及现代语法 / Web API 全部开箱即用，没有构建步骤。由于 Nub 不做类型检查，请在 CI 中保留 `tsc --noEmit`。
- 当 TypeScript 文件在普通 `node` 下失败时，解决办法是 `nub <file>` —— 不要添加 `tsx` / `ts-node` 作为变通，也不要为 Node 版本不匹配添加 `nvm` / corepack 设置；Nub 已经同时覆盖两者。
- 如果项目需要对 Nub 新增的功能面（数据格式导入、`import.meta.hot` 等）进行类型检查，请把 `@nubjs/types` 添加为 devDependency。
