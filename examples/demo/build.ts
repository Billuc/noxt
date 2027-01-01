/**
 * Noxt demo hub — build step.
 *
 * Run from this directory (`examples/demo`):
 *   bun run build.ts                       # production build to .cache/ + dist/
 *   NOXT_MODE=dev bun run build.ts         # dev islands (sourcemaps, no minify)
 *   NOXT_BASE=/demo bun run build.ts       # base-path prefixing
 *
 * Then serve the production bundle with `node dist/server/index.js`.
 */
import {
  BuildPipeline,
  discoverAPIs,
  generateAPIFile,
  discoverSSRRoutes,
  generateSSRFile,
  discoverAssets,
  generateAssetUtils,
  discoverIslands,
  prerenderIslands,
  discoverMarkdownPages,
  prerenderMarkdownPages,
  discoverPreactPages,
  prerenderPreactPages,
  generateRouteMap,
  generateRouteUtils,
  bundleProductionServer,
  generateServiceWorker,
  generateStaticPages,
} from "noxt";

const base = Bun.env.NOXT_BASE ?? "";

async function bundleForProduction({ serveScript }: { serveScript: string }) {
  if (Bun.env.NOXT_MODE !== "dev") {
    await bundleProductionServer({ serveScript });
  }
}

// Islands first: pages embed them via <Island>, so they must be prerendered first.
const context = await BuildPipeline.newPipeline()
  .with(() => ({ base, serveScript: "serve.ts" }))
  .with(discoverIslands)
  .with(prerenderIslands)
  .with(discoverAssets)
  .with(generateAssetUtils)
  .with(discoverPreactPages)
  .with(discoverMarkdownPages)
  .with(({ preactFiles, markdownFiles }) => ({
    pageFiles: [...preactFiles, ...markdownFiles],
  }))
  .with(generateRouteUtils)
  .with(prerenderPreactPages)
  .with(prerenderMarkdownPages)
  .with(discoverAPIs)
  .do(generateAPIFile)
  .with(discoverSSRRoutes)
  .do(generateSSRFile)
  .with(({ preactPages, markdownPages }) => ({
    pages: [...preactPages, ...markdownPages],
  }))
  .with(generateStaticPages)
  .with(
    generateServiceWorker({
      name: "Noxt Demo",
      shortName: "Noxt",
      description: "Demo hub for the Noxt framework",
      icons: [{ src: "logo.svg", sizes: "any", type: "image/svg+xml" }],
      themeColor: "#3b82f6",
      backgroundColor: "#ffffff",
      display: "standalone" as const,
    }),
  )
  .with(generateRouteMap)
  .do(bundleForProduction)
  .build();

console.log(
  `Prerendered ${context.preactPages.length} preact pages, ` +
    `${context.markdownPages.length} markdown pages, ` +
    `${context.islands.length} islands, ` +
    `${context.assets.length} assets, ` +
    `${context.endpointEntries.length} API endpoints, ` +
    `${context.ssrRouteEntries.length} SSR routes.`,
);
