---
title: Layouts
description: Wrap Markdown bodies in reusable Preact documents and pass frontmatter as props.
section: Pages
route: /pages/layouts
layout: src/layouts/DocsLayout.tsx
---

A Markdown layout is a Preact component with a default export. Every frontmatter key becomes a prop.

```tsx
interface Props {
  title?: string;
  children?: ComponentChildren;
}

export default function Guide({ title, children }: Props) {
  return (
    <html>
      <head><title>{title ?? "Guide"}</title></head>
      <body>
        <main>{children}</main>
      </body>
    </html>
  );
}
```

## Render children

Place `{children}` exactly where the converted Markdown belongs. The child is injected as a rendered HTML placeholder during page generation.

## Use generated utilities

Because layouts render inside Noxt's utility provider, call `useUtilsContext()` for generated page and asset URLs:

```tsx
const { page, asset } = useUtilsContext();
```

## Design frontmatter deliberately

Common props include `title`, `description`, `section`, navigation identifiers, and layout-only display modes. Keep content metadata in frontmatter and styling in CSS.

The layout default export must be a component function. An absent or invalid default export causes the page to be skipped.
