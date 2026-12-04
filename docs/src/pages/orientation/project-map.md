---
title: Project map
description: A conventional Noxt project, from authored source to generated cache and deployable output.
section: Orientation
route: /orientation/project-map
layout: src/layouts/DocsLayout.tsx
---

Start with the directory shape that the built-in discovery steps understand.

```text
src/
  pages/
    index.tsx
    guide.md
  layouts/
    DocsLayout.tsx
  islands/
    Counter.tsx
  api/
    posts.ts
  ssr/
    search.ts
  assets/
    style.css
build.ts
serve.ts
```

## Authored and generated locations

`src` is authored. `.cache` is generated for prerendered pages, island bundles, route metadata, and typed utility modules. `dist` is the deployable static output.

Do not hand-edit `.cache` or `dist`.

## Index-route shortening

An `index` file represents its directory:

```text
src/pages/index.md        -> /
src/pages/blog/index.md   -> /blog
src/api/admin/index.ts    -> /api/admin
```

## Skipped source files

Page and island modules without a usable default-exported component are skipped after an error is logged. This lets incomplete files remain in a project, but check build logs rather than assuming every source file became a route.
