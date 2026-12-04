---
title: Servers
description: Plug generated Noxt routes into Bun or another Fetch-style host.
section: Advanced
route: /advanced/servers
layout: src/layouts/DocsLayout.tsx
---

Noxt supplies route-management classes, while the project supplies the concrete server creation callback.

```ts
const createServer = async ({ routes }) =>
  Bun.serve({ port: 3000, routes });

const server = new NoxtProdServer(createServer);
await server.start();
```

## Production

`NoxtProdServer` imports generated API and SSR modules, reads `.cache/routes.json`, and passes the combined route table once.

## Development

```ts
const server = new NoxtDevServer(["bun", "./build.ts"], createServer);
```

The dev server:

1. runs the build command
2. imports generated routes
3. injects reload support into HTML responses
4. watches `src`
5. rebuilds and calls `reload()` after changes

Your server object must satisfy:

```ts
interface ServerImplementation {
  reload(options: { routes: RouteHandlers<any> }):
    ServerImplementation | Promise<ServerImplementation>;
}
```

## Host responsibility

The generated route table does not define middleware, custom 404s, method mismatch responses, or redirects. The selected host controls those behaviors.

Noxt's included development server depends on Bun process spawning even if the production host uses another runtime.
