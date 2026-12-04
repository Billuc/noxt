---
title: Public exports
description: Reference the values and types exported by the noxt package root.
section: Reference
route: /reference/exports
layout: src/layouts/DocsLayout.tsx
---

The root package contains build, page, and server primitives.

## Values

- `BuildPipeline` composes ordered build steps.
- `Island` places a hydrated component.
- `discoverIslands` and `prerenderIslands` generate and bundle islands.
- `discoverPreactPages` and `prerenderPreactPages` build Preact pages.
- `discoverMarkdownPages` and `prerenderMarkdownPages` build Markdown pages.
- `discoverAssets` and `generateAssetUtils` prepare public assets.
- `discoverAPIs` and `generateAPIFile` prepare API types and handlers.
- `discoverSSRRoutes` and `generateSSRFile` prepare SSR types and handlers.
- `generateRouteUtils` and `generateRouteMap` generate page links and routes.
- `generateStaticPages` exports `dist`.
- `generateServiceWorker` creates `dist/sw.js`.
- `NoxtDevServer` and `NoxtProdServer` manage generated routes.
- `UtilsContext` and `UtilsContextData` provide utility-context primitives.
- `SSRRoute` represents an SSR route value.

## Types

Root type exports include `APIEndpoint`, `ApiFunction`, `SearchParamSchema`, `InferDefinitions`, `AssetEntry`, `AssetFunction`, `IslandEntry`, `MarkdownPage`, `PageFunction`, `PreactPage`, `RouteDefinition`, `RouteHandlers`, `SSRFunction`, `SSRUrlFunction`, and `ServerImplementation`.

## Subpaths

- `noxt/api` contains endpoint builders and discovery.
- `noxt/ssr` contains SSR route builders and discovery.
- `noxt/runtime` contains browser helpers, runtime helpers, and context.
