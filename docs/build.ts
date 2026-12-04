import {
  BuildPipeline,
  discoverAssets,
  discoverMarkdownPages,
  generateAssetUtils,
  generateRouteMap,
  generateRouteUtils,
  generateServiceWorker,
  generateStaticPages,
  prerenderMarkdownPages,
} from "noxt";

const base = Bun.env.NOXT_BASE ?? "";

const context = await BuildPipeline.newPipeline()
  .with(() => ({ base, islands: [] }))
  .with(discoverAssets)
  .with(generateAssetUtils)
  .with(discoverMarkdownPages)
  .with(({ markdownFiles }) => ({ pageFiles: markdownFiles }))
  .with(generateRouteUtils)
  .with(prerenderMarkdownPages)
  .with(({ markdownPages }) => ({ pages: markdownPages }))
  .with(generateStaticPages)
  .with(generateServiceWorker)
  .with(generateRouteMap)
  .build();

console.log(
  `Built ${context.markdownPages.length} pages and ${context.assets.length} assets.`,
);
