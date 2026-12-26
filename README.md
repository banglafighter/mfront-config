# mfront-config

Shared TypeScript presets and a Vite factory for React, Tailwind CSS and MFront. ESM, Node 24+, pnpm 12.4.2. Licensed under Apache-2.0.

[How mfront-config works](docs/mfront-config.adoc) covers the starter, environment settings, TypeScript presets and library packaging.

## Use in a workspace

1. Extract the package to mfront-dependency/mfront-config. The workspace should include mfront-dependency/*.
2. In the consuming UI package, add mfront-config as a devDependency with version workspace:*. Install Vite 8, Tailwind CSS 4, TypeScript 6, @types/node, @types/react and @types/react-dom in the consuming project. Provide React and React DOM as runtime dependencies.
3. Run pnpm install at the workspace root. Workspace links load TypeScript from src directly on Node 24. No initial build is required. Restart Vite after changing shared configuration. Use a normal linked workspace, with symlink resolution enabled. For distribution use pnpm pack or pnpm publish so publishConfig replaces the source exports with compiled ESM and declaration paths. Never install the source ZIP as a registry tarball.
4. Review examples/ and adapt only the files you need. The example assumes application/starter/ui and uienv at the workspace root. The envDir path resolves relative to the application root. Change it for other layouts. The example Capacitor adapter requires @capacitor/cli and your own app ID. Native projects and signing are separate.
5. For independently versioned projects, distribute the package through your registry and pin the tested version in each pnpm catalog. The archive is unpublished.

## Application commands

- start = vite
- build = vite build
- mobile:start = vite --mode mobile
- mobile:build = vite build --mode mobile:production
- Institution examples: vite --mode web:plscr and vite build --mode mobile:plscr-prod.

Use the example vite.config.ts as the adapter. Vite does not automatically load mfront.config.ts. No mfront-cli binary is included.

## Configuration

The package root exports defineConfig and parseAppConfig. The /vite entry exports createViteConfig. The three tsconfig presets are available as mfront-config/tsconfig.base.json, mfront-config/tsconfig.browser.json and mfront-config/tsconfig.node.json.

The environment name selects .env and .env.<environment> through Vite. The shared API_BASE_URL and ASSETS_BASE_URL keys, the application's publicEnvKeys and platform metadata go into __APP_ENV__. The factory disables automatic VITE_ exposure. Use PORT to override the development server port. Do not put secrets in client-facing values. Single names other than web and mobile are treated as web environments.

## Maintenance

Run pnpm install and pnpm test in a standalone checkout. Tests use Node's test runner and in-memory Vite builds. Run pnpm pack to create a distribution tarball. The ZIP includes source, presets, compiled modules, declarations, tests and examples. No lockfile or node_modules is bundled.

## Public application settings

In the application's mfront.config.ts, set `publicEnvKeys` next to `platforms`.
To preserve the previous branding and login keys, opt in to the ones you use.

```ts
publicEnvKeys: [
    "APPLICATION_NAME", "APPLICATION_SHORT_NAME", "APPLICATION_ADDRESS",
    "APPLICATION_LOGO", "LOGIN_VIEW_TITLE", "LOGIN_VIEW_SUBTITLE",
],
```

Only exact names match. PORT controls the development server. Applications
can choose separate envDir paths and add custom keys without editing this package.
Move any custom VITE_ values to publicEnvKeys and read them through env from mfront.
Everything exposed to a browser is public. Keep credentials out of these values.
