---
title: What is Noxt?
description: A small TypeScript web framework for prerendered pages, Preact islands, typed endpoints, and minimal client JavaScript.
section: Orientation
route: /orientation/what-is-noxt
layout: src/layouts/DocsLayout.tsx
---

Noxt is a Typescript web metaframework based on Preact. Noxt builds web pages ahead of time and keeps the interactive parts separate. Most of a page is ordinary HTML. A component becomes client-side code only when you place it in `src/islands` and render it as an island.

The browser only receives complete pages, assets, and small JavaScript bundles.

## The framework in one view

- `src/pages` contains Markdown or Preact pages.
- `src/islands` contains components that can hydrate in the browser.
- `src/api` contains validated typed HTTP endpoints.
- `src/ssr` contains server-rendered HTML fragments.
- `src/assets` contains public files.
- `src/layouts` conventionally contains shared Markdown layouts.

## Where Noxt fits

Choose Noxt when pages are the natural unit of your application and only part of each page needs hydration. It is especially comfortable for:

- documentation and publishing sites
- product and marketing pages
- small full-stack applications
- interfaces with focused interactive widgets

If the entire product behaves like one continuously hydrated application, an SPA-oriented framework may be a closer fit.

## The contract

Noxt provides file discovery and build steps rather than hiding them behind a large runtime. A project writes a build pipeline, which decides what to discover, generate, prerender, and export.
