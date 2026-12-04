---
title: Assets
description: Discover public files and generate type-safe asset URLs.
section: Pages
route: /pages/assets
layout: src/layouts/DocsLayout.tsx
---

Files in `src/assets` become public assets. A file at `src/assets/images/logo.svg` receives:

```text
/assets/images/logo.svg
```

## Generate typed helpers

Run `discoverAssets()` before `generateAssetUtils()`. The second step returns `asset` for build-time rendering and generates `.cache/assets.ts` for type augmentation.

Use it from a page, layout, or island:

```tsx
const { asset } = useUtilsContext();

<img src={asset("/assets/images/logo.svg")} alt="Logo" />
```

## Base paths

`asset()` prefixes the configured base:

```text
asset("/assets/site.css")
NOXT_BASE=/docs
=> /docs/assets/site.css
```

## Export behavior

Static generation copies discovered assets into `dist/assets`. Island and page URLs remain useful in both the Noxt server and a static host.
