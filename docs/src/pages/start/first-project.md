---
title: First project
description: Create a one-page Noxt project with Markdown, a layout, an asset, and a static build.
section: First steps
route: /start/first-project
layout: src/layouts/DocsLayout.tsx
---

The smallest useful project contains a page, a build script, and a server.

## Add a page

Create `src/pages/index.md`:

```markdown
---
title: Hello Noxt
layout: src/layouts/Main.tsx
---

Your first page is already HTML.
```

## Add the layout

```tsx
import { h, type ComponentChildren } from "preact";

export default function Main({ children }: { children?: ComponentChildren }) {
  return (
    <html lang="en">
      <head><meta charSet="utf-8" /></head>
      <body>{children}</body>
    </html>
  );
}
```

## Build it

Use the same primitives as this documentation:

```ts
const result = await BuildPipeline.newPipeline()
  .with(() => ({ base: "", islands: [] }))
  .with(discoverAssets)
  .with(generateAssetUtils)
  .with(discoverMarkdownPages)
  .with(({ markdownFiles }) => ({ pageFiles: markdownFiles }))
  .with(generateRouteUtils)
  .with(prerenderMarkdownPages)
  .with(({ markdownPages }) => ({ pages: markdownPages }))
  .with(generateStaticPages)
  .build();
```

Add route-map and service-worker steps when the project needs them. This
documentation project's `build.ts` is a complete example.

## Run the server

`NoxtProdServer` reads `.cache/routes.json`; `NoxtDevServer` rebuilds and reloads routes when `src` changes.
