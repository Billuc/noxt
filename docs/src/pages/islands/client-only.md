---
title: Client-only rendering
description: Skip island server markup when the component depends on browser-only state.
section: Islands
route: /islands/client-only
layout: src/layouts/DocsLayout.tsx
---

Use `client:only` when a component cannot produce stable or useful server markup.

```tsx
<Island component={Clock} props={{}} client:only />
```

Noxt emits the island marker and module script but leaves the marker's children empty. The browser renders the component from scratch.

## Good uses

- browser storage preferences
- window dimensions
- timers and clocks
- APIs available only in the browser
- intentionally lazy widgets

## Tradeoff

A normal island can paint before JavaScript downloads and then hydrate. A client-only island paints only after its module runs. Prefer normal rendering unless browser-only behavior makes server output incorrect or wasteful.

## Keep prop serialization

Client-only islands still receive serialized props. Do not read `window` during the module's top-level execution if the module may be imported during bundling or server prerendering; keep browser access inside component lifecycle code or effects.
