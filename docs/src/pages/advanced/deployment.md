---
title: Deployment
description: Choose between static-only hosting and a host for generated dynamic routes.
section: Advanced
route: /advanced/deployment
layout: src/layouts/DocsLayout.tsx
---

For a static site, deploy `dist`.

```text
dist/
  index.html
  guide/index.html
  assets/
  _islands/
  sw.js
```

## Static host requirements

The host should:

- map `/guide` to `/guide/index.html`
- serve JavaScript with a JavaScript MIME type
- serve CSS and image assets normally
- preserve the configured base path
- provide HTTPS for service workers

## Full-stack host requirements

If the project contains `src/api` or `src/ssr`, deploy a process that starts a Noxt production server or adapts its generated handlers:

```ts
const server = new NoxtProdServer(createServer);
await server.start();
```

The deployment must include `.cache` files used by route imports, not just `dist`.

## Release checklist

1. Run the build from the application root.
2. Read the route and diagnostic counts.
3. Verify expected page files in `dist`.
4. Request assets and island modules.
5. Test API and SSR routes over the production host.
6. Rebuild with the intended base path.
7. Verify service-worker URLs if enabled.

Generated output is not a substitute for a smoke test.
