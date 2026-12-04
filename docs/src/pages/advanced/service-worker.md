---
title: Service worker
description: Generate an offline cache for the static manifest and register it explicitly.
section: Advanced
route: /advanced/service-worker
layout: src/layouts/DocsLayout.tsx
---

Run `generateServiceWorker()` after `generateStaticPages()`:

```ts
.with(generateStaticPages)
.with(generateServiceWorker)
```

The step writes `dist/sw.js`. Its default cache version comes from `Date.now()`.

## Cache behavior

- install precaches manifest URLs
- activate removes older `noxt-*` caches
- GET requests return a cache match when present
- a network request refreshes the cache in the background
- network failure falls back to a cached response

Non-GET requests and `sw.js` itself are not handled by the generated fetch strategy.

## Registration

Generation does not register the worker:

```ts
if ("serviceWorker" in navigator) {
  await navigator.serviceWorker.register("/sw.js");
}
```

Place registration behind client-side code in an island or a deliberately added script.

## Manifest caution

Generated island manifest paths must be checked against the deployment layout when offline support is essential. A failed precache installation can prevent the worker from taking control, so verify every precache URL after building.
