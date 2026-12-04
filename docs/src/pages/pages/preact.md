---
title: Preact pages
description: Return complete documents from server-prerendered Preact components.
section: Pages
route: /pages/preact
layout: src/layouts/DocsLayout.tsx
---

A Preact page is a default-exported component in `src/pages`.

```tsx
import { h } from "preact";
import { useUtilsContext } from "noxt/runtime";

export default function About() {
  const { page, asset } = useUtilsContext();

  return (
    <html lang="en">
      <head>
        <title>About</title>
        <link rel="stylesheet" href={asset("/assets/site.css")} />
      </head>
      <body>
        <main>
          <h1>About</h1>
          <a href={page("/")}>Home</a>
        </main>
      </body>
    </html>
  );
}
```

## Return a document

Pages should normally return `<html>`, with `<head>` and `<body>`. Noxt prerenders the component with utility context and writes the string to `.cache`.

## Do not expect page hydration

Event handlers in a page component do not receive a client bundle automatically. Put stateful behavior in an island and embed it with `Island`.

## Compose server components

Pages can import and call ordinary Preact components. That composition stays build-time unless a component is mounted through an island boundary.
