# MFront configuration

Default to read-only review. Provide proposed changes in chat unless the user explicitly requests edits. Never publish, commit or modify consuming applications without permission.

Keep TypeScript presets in typescript/ and Node ESM source in src/. Generate dist/ with pnpm build. Keep the exported paths stable across compatible versions. Never embed credentials in client bundles or examples. Use pnpm test to verify changes when authorized.
