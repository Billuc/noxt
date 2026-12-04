---
title: File-based routing
description: Convert page filenames into stable URLs without maintaining a route table by hand.
section: Pages
route: /pages/routing
layout: src/layouts/DocsLayout.tsx
---

Every default-exported Preact page and every Markdown file under `src/pages` becomes a route.

```text
src/pages/index.tsx             -> /
src/pages/about.md              -> /about
src/pages/blog/index.tsx        -> /blog
src/pages/guides/install.md     -> /guides/install
```

Noxt removes the extension and shortens a trailing `index`.

## Route safety

The generated `page()` helper receives a union of discovered route strings. This catches renamed and missing pages during TypeScript checking.

```ts
const { page } = useUtilsContext();

page("/about");
page("/about", { source: "home" });
```

Query values can be strings, numbers, booleans, undefined, or arrays.

## Avoid route collisions

Do not create both:

```text
src/pages/blog.tsx
src/pages/blog.md
```

They produce the same URL. Keep one route source.
