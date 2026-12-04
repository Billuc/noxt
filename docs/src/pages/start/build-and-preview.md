---
title: Build and preview
description: Produce the static dist directory, then serve generated routes with the production server.
section: First steps
route: /start/build-and-preview
layout: src/layouts/DocsLayout.tsx
---

A production run has two explicit phases.

```bash
bun run build
bun run serve
```

The build writes generated TypeScript and prerendered HTML to `.cache`, then copies deployable files to `dist`.

## Preview output

`NoxtProdServer` reads `.cache/routes.json` once and creates route handlers that serve:

- prerendered page HTML
- assets
- island bundles
- `dist/sw.js`

Static hosting can use `dist` directly. A dynamic Noxt server is only necessary for API or SSR handlers.

## Base path

Set the same base value for build and preview:

```bash
NOXT_BASE=/docs bun run build
NOXT_BASE=/docs bun run serve
```

## Port

```bash
PORT=4000 bun run serve
```

The supplied server reads the environment in `serve.ts`; this is a project convention, not a framework-global setting.
