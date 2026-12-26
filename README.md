# mfront-config

Shared TypeScript presets and Vite configuration for MFront. Use Node.js 24 or later.

## Install in a React application

```sh
pnpm add -D mfront-config vite@8 tailwindcss@4 typescript@6 @types/node @types/react @types/react-dom
```

Create `mfront.config.ts` beside the application's `index.html`.

```ts
import { defineConfig } from "mfront-config"

export default defineConfig({
    name: "starter",
    platforms: { web: { port: 1204, buildDir: "dist" } }
})
```

Connect it to Vite in `vite.config.ts`.

```ts
import { createViteConfig } from "mfront-config/vite"
import config from "./mfront.config.ts"

export default createViteConfig({ ...config, root: import.meta.dirname })
```

Extend `mfront-config/tsconfig.browser.json` in the application. Enable `allowImportingTsExtensions` and include Node types if checking the configuration files. Run `pnpm exec vite` to start or `pnpm exec vite build` to build.

The default environment directory is `../../../uienv` relative to the UI directory. Set `envDir` to change it. The browser receives `API_BASE_URL`, `ASSETS_BASE_URL` and explicitly allowed `publicEnvKeys`. Never put secrets in public values.

## Dependency versions

Generators can import `catalog` from `mfront-config/catalog.mjs` after installation. Keep consumer versions in the root `pnpm-workspace.yaml` so a clean install can resolve `catalog:` entries before dependencies are installed.

[Read the configuration guide](https://mfront.banglafighter.org/latest/reference/mfront-config.html)

## Library development

Workspace links resolve the TypeScript sources. Run `pnpm test` and `pnpm pack` from this package. pnpm applies `publishConfig` to expose compiled JavaScript and declarations in the npm archive.
