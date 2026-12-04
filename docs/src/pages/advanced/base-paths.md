---
title: Base paths
description: Build and serve one project below a URL prefix.
section: Advanced
route: /advanced/base-paths
layout: src/layouts/DocsLayout.tsx
---

Pass `base` to build steps and environment-aware server code.

```ts
const base = Bun.env.NOXT_BASE ?? "";

BuildPipeline.newPipeline()
  .with(() => ({ base }))
```

Use a consistent leading-slash form with no trailing slash:

```bash
NOXT_BASE=/docs
```

## Effects

The base is applied to generated:

- page links from `page()`
- asset URLs from `asset()`
- API and SSR client URLs
- island bundle links
- route-map keys
- static export manifest keys

## Build and preview must agree

```bash
NOXT_BASE=/docs bun run build
NOXT_BASE=/docs bun run serve
```

Do not build once with one base and preview with another.

## Known boundaries

Base paths are composed by concatenation. The development HMR endpoint remains `/__noxt_hmr`. If you register the generated service worker, include the same base in its URL and scope:

```ts
navigator.serviceWorker.register("/docs/sw.js", { scope: "/docs/" });
```
