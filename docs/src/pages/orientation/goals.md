---
title: Design goals
description: The constraints behind Noxt's rendering model, type system, and build pipeline.
section: Orientation
route: /orientation/goals
layout: src/layouts/DocsLayout.tsx
---

Here are the goals that Noxt tries to achieve.

## Small payloads

Only island modules become browser bundles. The surrounding page is prerendered HTML. This means that you can make only the interactive part be rendered in Javascript.

## Full type-safety

Noxt generates route, asset, API, and SSR definitions from source files. These definitions are used to create type-safe functions that can be used to reference routes and assets or call API and SSR endpoints with full type-safety across the client-server boundary.

## Make the build explicit

Each project owns its build process. You decide what should be included in your build script. You can use a `BuildPipeline` and pick only what you need.

## Make the library itself small too.

Noxt depends only on a few hand-picked libraries: Preact, Esbuild, Superstruct, Micromark + a few other. They were chosen so that Noxt itself as a library + its dependencies is quite small.
