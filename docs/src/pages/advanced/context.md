---
title: Typed utilities context
description: Use generated route and endpoint types through one context object in pages, layouts, and islands.
section: Advanced
route: /advanced/context
layout: src/layouts/DocsLayout.tsx
---

Import `useUtilsContext` from `noxt/runtime`:

```ts
const { api, ssr, ssrUrl, page, asset } = useUtilsContext();
```

It exposes:

- `api(route, method)` creates a typed endpoint caller.
- `ssr(route, method)` creates a typed fragment caller.
- `ssrUrl(route, method, input)` builds a direct SSR URL.
- `page(route, query?)` builds a typed page URL.
- `asset(id)` builds a typed public asset URL.

## How types are generated

Build steps create modules under `.cache` that augment `NoxtContextDefinitions`:

- `.cache/pages.ts`
- `.cache/assets.ts`
- `.cache/api.ts`
- `.cache/ssr.ts`

Include those files in `tsconfig.json`. Then the same hook accepts project-specific literal unions without a project-specific wrapper.

## Build-time and browser-time providers

Pages render with a server-side provider containing the generated build-time utilities. Generated island scripts create a browser provider with the same base-path-aware helpers.

SSR fragment handlers render independently and do not receive the page utility provider.
