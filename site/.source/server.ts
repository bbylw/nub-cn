// @ts-nocheck
import * as __fd_glob_35 from "../content/docs/runtime/workers.mdx?collection=docs"
import * as __fd_glob_34 from "../content/docs/runtime/web-storage.mdx?collection=docs"
import * as __fd_glob_33 from "../content/docs/runtime/typescript.mdx?collection=docs"
import * as __fd_glob_32 from "../content/docs/runtime/resolution.mdx?collection=docs"
import * as __fd_glob_31 from "../content/docs/runtime/loaders.mdx?collection=docs"
import * as __fd_glob_30 from "../content/docs/runtime/jsx.mdx?collection=docs"
import * as __fd_glob_29 from "../content/docs/runtime/index.mdx?collection=docs"
import * as __fd_glob_28 from "../content/docs/runtime/env.mdx?collection=docs"
import * as __fd_glob_27 from "../content/docs/runtime/decorators.mdx?collection=docs"
import * as __fd_glob_26 from "../content/docs/runner/run.mdx?collection=docs"
import * as __fd_glob_25 from "../content/docs/runner/index.mdx?collection=docs"
import * as __fd_glob_24 from "../content/docs/runner/exec.mdx?collection=docs"
import * as __fd_glob_23 from "../content/docs/runner/dlx.mdx?collection=docs"
import * as __fd_glob_22 from "../content/docs/install/yarn.mdx?collection=docs"
import * as __fd_glob_21 from "../content/docs/install/virtual-store.mdx?collection=docs"
import * as __fd_glob_20 from "../content/docs/install/pnpm.mdx?collection=docs"
import * as __fd_glob_19 from "../content/docs/install/npm.mdx?collection=docs"
import * as __fd_glob_18 from "../content/docs/install/index.mdx?collection=docs"
import * as __fd_glob_17 from "../content/docs/install/bun.mdx?collection=docs"
import * as __fd_glob_16 from "../content/docs/watch.mdx?collection=docs"
import * as __fd_glob_15 from "../content/docs/setup-nub.mdx?collection=docs"
import * as __fd_glob_14 from "../content/docs/pm.mdx?collection=docs"
import * as __fd_glob_13 from "../content/docs/pm-shim.mdx?collection=docs"
import * as __fd_glob_12 from "../content/docs/plugins.mdx?collection=docs"
import * as __fd_glob_11 from "../content/docs/node.mdx?collection=docs"
import * as __fd_glob_10 from "../content/docs/index.mdx?collection=docs"
import * as __fd_glob_9 from "../content/docs/faq.mdx?collection=docs"
import * as __fd_glob_8 from "../content/docs/docker.mdx?collection=docs"
import { default as __fd_glob_7 } from "../content/docs/runtime/meta.json?collection=docs"
import { default as __fd_glob_6 } from "../content/docs/runner/meta.json?collection=docs"
import { default as __fd_glob_5 } from "../content/docs/install/meta.json?collection=docs"
import { default as __fd_glob_4 } from "../content/docs/meta.json?collection=docs"
import * as __fd_glob_3 from "../content/guides/turborepo.mdx?collection=guides"
import * as __fd_glob_2 from "../content/guides/index.mdx?collection=guides"
import * as __fd_glob_1 from "../content/guides/bun-to-nub.mdx?collection=guides"
import { default as __fd_glob_0 } from "../content/guides/meta.json?collection=guides"
import { server } from 'fumadocs-mdx/runtime/server';
import type * as Config from '../source.config';

const create = server<typeof Config, import("fumadocs-mdx/runtime/types").InternalTypeConfig & {
  DocData: {
  }
}>({"doc":{"passthroughs":["extractedReferences"]}});

export const docs = await create.docs("docs", "content/docs", {"meta.json": __fd_glob_4, "install/meta.json": __fd_glob_5, "runner/meta.json": __fd_glob_6, "runtime/meta.json": __fd_glob_7, }, {"docker.mdx": __fd_glob_8, "faq.mdx": __fd_glob_9, "index.mdx": __fd_glob_10, "node.mdx": __fd_glob_11, "plugins.mdx": __fd_glob_12, "pm-shim.mdx": __fd_glob_13, "pm.mdx": __fd_glob_14, "setup-nub.mdx": __fd_glob_15, "watch.mdx": __fd_glob_16, "install/bun.mdx": __fd_glob_17, "install/index.mdx": __fd_glob_18, "install/npm.mdx": __fd_glob_19, "install/pnpm.mdx": __fd_glob_20, "install/virtual-store.mdx": __fd_glob_21, "install/yarn.mdx": __fd_glob_22, "runner/dlx.mdx": __fd_glob_23, "runner/exec.mdx": __fd_glob_24, "runner/index.mdx": __fd_glob_25, "runner/run.mdx": __fd_glob_26, "runtime/decorators.mdx": __fd_glob_27, "runtime/env.mdx": __fd_glob_28, "runtime/index.mdx": __fd_glob_29, "runtime/jsx.mdx": __fd_glob_30, "runtime/loaders.mdx": __fd_glob_31, "runtime/resolution.mdx": __fd_glob_32, "runtime/typescript.mdx": __fd_glob_33, "runtime/web-storage.mdx": __fd_glob_34, "runtime/workers.mdx": __fd_glob_35, });

export const guides = await create.docs("guides", "content/guides", {"meta.json": __fd_glob_0, }, {"bun-to-nub.mdx": __fd_glob_1, "index.mdx": __fd_glob_2, "turborepo.mdx": __fd_glob_3, });