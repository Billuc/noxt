---
title: Configuration
description: Reference the TypeScript, package, environment, and directory conventions used by current Noxt projects.
section: Reference
route: /reference/configuration
layout: src/layouts/DocsLayout.tsx
---

Noxt does not currently read a framework configuration file. Project build and server scripts are the configuration boundary.

## TypeScript

Use an ESM/bundler configuration with Preact JSX:

```json
{
  "compilerOptions": {
    "jsx": "react",
    "jsxFactory": "h",
    "jsxFragmentFactory": "Fragment",
    "moduleResolution": "bundler",
    "strict": true
  },
  "include": ["src", ".cache/**/*.ts"]
}
```

## Package scripts

```json
{
  "scripts": {
    "build": "bun run build.ts",
    "serve": "bun run serve.ts",
    "dev": "bun run --feature=DEVEL serve.ts"
  }
}
```

## Environment variables

- `NOXT_BASE` sets the public URL prefix.
- `NOXT_MODE=dev` enables island source maps and unminified bundles.
- `PORT` sets the project server port.

`NOXT_BASE` and `PORT` are read by the example project scripts, so copy that behavior into a custom build and server.

## Ignore output

Keep `.cache`, `dist`, and `node_modules` out of version control. Keep the build script, source pages, and dependency lockfile.
