# Noxt

A high-performance web framework built with [Bun](https://bun.sh), a fast all-in-one JavaScript runtime. Noxt combines prerendering with an islands architecture for minimal client-side JavaScript.

## Features

- **Built on Bun**: Leverage the speed and efficiency of Bun's JavaScript runtime
- **Zero-config Setup**: Get started quickly with minimal configuration
- **TypeScript Support**: Full TypeScript support out of the box
- **Fast Execution**: Native performance with near-instant startup times
- **Small bundle size**: Small bundle sizes and client-side JS execution times thanks to prerendering

## Documentation

Full documentation is available in the [docs/](docs/) directory:

- [Index](docs/index.md) - Table of contents
- [Getting Started](docs/01-getting-started.md) - Installation and basic usage
- [Pages & Routing](docs/02-pages-and-routing.md) - File-based routing and page creation
- [Islands](docs/03-islands.md) - Interactive components with client-side hydration
- [useFetch Hook](docs/04-use-fetch.md) - Client-side data fetching
- [Building & Deploying](docs/05-building-and-deploying.md) - Build and deployment guide
- [Architecture](docs/06-architecture.md) - Architecture and rendering pipeline
- [API Reference](docs/07-api-reference.md) - Complete API documentation

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) installed on your system for development and build scripts
- [Node.js](https://nodejs.org) installed on your system for the production server

### Installation

To install dependencies:

```bash
npm install
```

### Running Noxt

To start the dev server:

```bash
bun run index.ts
```

The server will start and be ready to handle requests.

### Typed frontend context

Pages and islands can import `useUtilsContext` directly from `noxt/runtime`.
Generated API, SSR, page, and asset files augment this hook automatically, so a
project-specific wrapper that imports `.cache` files is unnecessary.

```ts
import { useUtilsContext } from "noxt/runtime";

const { api, ssr, page, asset, ssrUrl } = useUtilsContext();
```

Because `.cache` is a dot-directory, include its generated TypeScript modules
explicitly in the project `tsconfig.json`:

```json
{
  "include": ["src", ".cache/**/*.ts"]
}
```

### Creating Pages

Create new page files in the `pages` directory with `.ts` or `.tsx` extensions. Each file automatically becomes a route based on its filename.

```bash
pages/
  index.ts        # Route: /
  about.ts        # Route: /about
  api/hello.ts    # Route: /api/hello
```

### Creating Islands

Islands are interactive components that run on the client. Define them using the `defineIsland` function and hydrate them correctly using the `prepareIsland` function.

Here is an example of an interactive island:

```ts
import { useState } from "preact/hooks";
import { html } from "htm/preact";
import { defineIsland } from "noxt";

function Hello() {
  const [name, setName] = useState("World");

  return html`
    <div class="hello-demo">
      <span>This is an interactive island !</span>
      <h2>Hello, ${name}!</h2>
      <input
        type="text"
        value=${name}
        onInput=${(e: Event) => setName((e.target as HTMLInputElement).value)}
      />
    </div>
  `;
}

export default defineIsland(Hello, import.meta.path);
```

It is imported in a page like so:

```ts
import Hello from "../islands/Hello";
import { prepareIsland } from "noxt";

const HelloIsland = await prepareIsland(Hello);
```

### Progressive Web App (PWA)

Noxt can generate a complete PWA setup during the build: a web app manifest
(`manifest.webmanifest`), icons copied to the output, and a service worker
(`sw.js`) that precaches the manifest and icons alongside your pages.

Pass the PWA config directly to `generateServiceWorker` when creating the
build step. URLs are resolved against `NOXT_BASE` so subpath deployments (e.g.
GitHub Pages) work correctly.

```ts
// build.ts
const base = Bun.env.NOXT_BASE ?? "";

await BuildPipeline.newPipeline()
  .with(() => ({ base }))
  // ... other build steps ...
  .with(generateStaticPages)
  .with(
    generateServiceWorker({
      name: "My App",
      shortName: "MyApp",
      description: "My awesome application",
      icons: [
        { src: "icon-192.png", sizes: "192x192" },
        { src: "icon-512.png", sizes: "512x512", purpose: "any maskable" },
      ],
      themeColor: "#3b82f6",
      backgroundColor: "#ffffff",
      display: "standalone",
    }),
  )
  .build();
```

Icon `src` paths must be relative to `src/assets`. Icons are copied to
`dist/client/assets`, and the generated `manifest.webmanifest` and icons are
automatically added to the service worker precache. The `startUrl` and `scope`
values are always resolved relative to the configured base path.

#### Automatic page integration

`generateServiceWorker` adds the manifest, theme-color, and icon links to the
`<head>` of every generated HTML page, and adds the service-worker registration
script to its `<body>`. No layout component or runtime registration code is
required. All injected URLs include the configured base path.

## Production output

Call `bundleProductionServer` from your build script after generating the API
and SSR modules and the route manifest:

```ts
import { bundleProductionServer } from "noxt";

await bundleProductionServer({ serveScript: "serve.ts" });
```

Node adapters are available from `noxt/node`, keeping Node builtins out of the
browser-shared `noxt/runtime` entry point:

```ts
import { createNodeServer } from "noxt/node";

const createServer = async ({ routes }) =>
  createNodeServer({ routes, port: 3000 });
```

The entry point also exports `NodeServer`, `toFetchRequest`, and
`toOutgoingMessage` for custom adapters. The serve script must statically
import the generated handlers and pass them with your `createServer` callback
so esbuild includes them in the bundle:

```ts
import { NoxtProdServer } from "noxt";
import { handlers as apiHandlers } from "./.cache/api.ts";
import { handlers as ssrHandlers } from "./.cache/ssr.ts";

const server = new NoxtProdServer(createServer, {
  ...apiHandlers,
  ...ssrHandlers,
});
await server.start();
```

Bundling the serve script itself preserves any custom server behavior. The
build writes public files to `dist/client` and the server bundle plus
`routes.json` to `dist/server`. Deploy `dist/client` alone to a static host, or
run `node dist/server/index.js` from any working directory to serve static,
API, and SSR routes.

## Commands

- `npm install` — Install dependencies.
- `bun run index.ts` — Start the development server.
- `bun run build.ts` — Run your project build, including `bundleProductionServer`.
- `node dist/server/index.js` — Run the production server from any directory.
- `npm test` — Run tests.
- `rm -rf .cache dist` — Clean build artifacts.

## Bundle Size

Noxt is built to minimize client-side JavaScript. By combining server-side rendering with selective, per-component hydration (interactive "islands"), Noxt avoids shipping and rehydrating a full client runtime like many SPA frameworks do. The practical benefits:

- **Much smaller client payloads:** Hydrate only what's interactive, not the whole page.
- **Faster load and render:** Less bytes over the network and less JS to parse/execute improves First Contentful Paint and Time to Interactive.
- **Lower bandwidth & CPU costs:** Smaller payloads reduce data transfer and battery/CPU use on low-end devices.

How Noxt achieves this and how to keep bundles small:

- **Islands over full-page hydration:** Use `defineIsland` and `prepareIsland` so only interactive parts are hydrated on the client while the rest is prerendered.
- **Prefer lightweight libraries:** Preact + HTM are intentionally small compared to heavier alternatives like React.
- **Code-split islands & dynamic imports:** Load optional features only when needed.
