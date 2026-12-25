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

- [Bun](https://bun.sh) installed on your system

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

Provide a `pwa` config when calling `generateServiceWorker` in your build
script. URLs are resolved against `NOXT_BASE` so subpath deployments (e.g.
GitHub Pages) work correctly.

```ts
// build.ts
const base = Bun.env.NOXT_BASE ?? "";

await BuildPipeline.newPipeline()
  .with(() => ({
    base,
    pwa: {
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
    },
  }))
  // ... other build steps ...
  .with(generateStaticPages)
  .with(generateServiceWorker)
  .build();
```

Icon `src` paths are resolved relative to `src/assets` unless they start with
`/`. The generated `manifest.webmanifest` and copied icons are automatically
added to the service worker precache.

#### Registering the service worker

Add the `<ServiceWorkerRegistration />` component to your root layout to
register the service worker automatically on the client:

```tsx
import { ServiceWorkerRegistration } from "noxt";

export function Layout({ children }) {
  return html`
    <html>
      <head>
        <link rel="manifest" href=${useUtilsContext().base + "/manifest.webmanifest"} />
      </head>
      <body>
        ${children}
        <${ServiceWorkerRegistration} base=${useUtilsContext().base} />
      </body>
    </html>
  `;
}
```

Or call `registerServiceWorker(base)` from `noxt/runtime` inside a `useEffect`.

## Commands

- `npm install` — Install dependencies.
- `bun run index.ts` — Start the development server.
- `bun build --target=bun --outdir=dist index.ts` — Bundle the project for production.
- `cd dist && bun run index.js` — Preview the bundled project.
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
