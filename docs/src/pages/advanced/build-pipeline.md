---
title: Build pipelines
description: Compose ordered discovery, generation, and prerender steps with an accumulating context.
section: Advanced
route: /advanced/build-pipeline
layout: src/layouts/DocsLayout.tsx
---

`BuildPipeline` is lazy. Steps run only when `build()` is called.

```ts
const context = await BuildPipeline.newPipeline()
  .with(() => ({ base: "/site" }))
  .with(discoverAssets)
  .with(generateAssetUtils)
  .build();
```

## `with()`

`with()` receives the accumulated context. Its returned object is shallow-merged into the next context.

```ts
.with(({ markdownFiles }) => ({
  pageFiles: markdownFiles,
}))
```

## `do()`

`do()` runs an effect and keeps the existing context:

```ts
.do(generateAPIFile)
```

Use it when generation writes files but does not need to contribute a new context field.

## Typical order

1. discover and bundle islands
2. discover assets and generate `asset()`
3. discover all page files
4. generate `page()`
5. prerender pages
6. discover API and SSR handlers
7. generate endpoint types
8. export static pages
9. generate the service worker and route map

## Working directory

Built-in discovery paths resolve from the process working directory. Run build commands from the Noxt application root.

## Error isolation

Page and island discovery loops log and skip unusable modules. This keeps one broken source from aborting every other prerender, but the finished build may contain fewer routes than expected. Treat diagnostics as build errors during deployment.
