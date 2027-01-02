# Noxt demo hub

Single project exercising most Noxt features end to end.

## Run

From this directory (`examples/demo`):

```bash
bun install
bun run build     # build .cache/, dist/client/, and dist/server/
bun run serve     # run dist/server/index.js on http://localhost:3000
```

Or both at once with `bun run dev`. Variants:

```bash
NOXT_MODE=dev bun run build        # dev islands (sourcemaps, no minify)
NOXT_BASE=/demo bun run build      # base-path prefixing
PORT=3001 bun run serve            # custom port (reuse the same NOXT_BASE as the build)
```

The production build bundles `serve.ts` itself, preserving custom server
behavior. `dist/client/` contains only public static files and can be deployed
to a static host. `dist/server/` contains `index.js` and `routes.json`; start it
with `node dist/server/index.js` from any working directory.

Development uses `dev.ts`, which sets `NOXT_MODE` and starts `NoxtDevServer`.
Both entries share `server.ts`, while only the production entry imports the
generated cache handlers. Node serving utilities come from `noxt/node`, which
exports `createNodeServer`, `NodeServer`, `toFetchRequest`, and
`toOutgoingMessage`.

Frontend utilities are available directly from `noxt/runtime`:

```ts
import { useApi, useUtilsContext } from "noxt/runtime";

const { api, ssr, page, asset, ssrUrl } = useUtilsContext();
const posts = api("/api/posts", "GET");
```

Generated cache modules augment `useUtilsContext` automatically. TypeScript
must include dot-directory files explicitly, as the demo does in
`tsconfig.json`:

```json
{
  "include": ["src", ".cache/**/*.ts"]
}
```

## Feature checklist

| Feature | Where |
|---|---|
| Preact pages + `page()` / query | `src/pages/index.tsx`, `src/pages/blog/index.tsx` |
| Markdown, default layout | `src/pages/about.md` → `/about` |
| Markdown frontmatter + custom layout | `src/pages/docs/getting-started.md` → `/docs/getting-started` |
| Island SSR + `devalue` Date props | `Counter` on `/` |
| `sharedSignal` across instances | Two `LikeButton`s on `/` |
| Client `page()`/`asset()` in islands | `ThemeToggle` on `/` |
| `client:only` island | `Clock` on `/` |
| `useApi` + query types (string/array/number/boolean) | `SearchPosts` on `/` and `/blog` |
| `useApi` GET + mutation POST | `Guestbook` on `/` |
| SSR query fragment + 400 on bad params | `SsrFragments` on `/`, try `/ssr/search?limit=abc` |
| SSR mutation fragment (devalue POST) | `SsrFragments` on `/`, `POST /ssr/greeting` |
| SSR handler throw → 500 | `SsrFragments` on `/`, `GET /ssr/crash` |
| SSR `ssrUrl` fragment links | `SsrFragments` on `/`, open raw `/ssr/greeting?name=…` |
| SSR index route shortening | `GET /ssr/panel` (`src/ssr/panel/index.ts`) |
| Query endpoint + 400 on bad params | `GET /api/posts`, try `/api/posts?limit=abc` |
| Mutation endpoint + 400, 201 status | `POST /api/guestbook` |
| Handler throw → 500 | `GET /api/crash` |
| Nested API route | `GET /api/admin/stats` |
| Assets + `asset()` + nested files | `logo.svg`, `nested/hero.svg` on `/` |
| Skipped files don't abort the build | `src/pages/broken-demo.ts`, `src/islands/old-helper.ts` (no default export) |
| Static output + PWA worker | `dist/client/`, `/sw.js` (registered on `/`) |

Generated artifacts: `.cache/` (pages, islands, development routes, utilities),
`dist/client/` (public files), and `dist/server/` (production bundle and routes).
