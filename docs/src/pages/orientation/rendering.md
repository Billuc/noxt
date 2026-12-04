---
title: How rendering works
description: Follow one build from route discovery to HTML, generated utilities, and exported files.
section: Orientation
route: /orientation/rendering
layout: src/layouts/DocsLayout.tsx
---

A Noxt build has a build-time half and a browser-time half.

## Build time

The pipeline:

1. discovers source files
2. builds island entry points and bundles
3. generates typed page and asset helpers
4. prerenders Preact and Markdown pages
5. discovers API and SSR handlers
6. exports pages, islands, assets, and a route map

Markdown uses Micromark. Both Markdown and Preact pages render through Preact to complete HTML strings.

## Browser time

Static HTML displays immediately. Each `<Island>` emits a marker, serialized props, and its required module script. That script finds matching markers and either hydrates existing server-rendered markup or renders a client-only island from scratch.

Island props are serialized with `devalue`, so supported rich values such as `Date` survive the server-to-browser boundary.

## Runtime requests

API and SSR modules become route handlers through the server's generated route map. A client helper serializes input and returns a parsed value or HTML string.

The server still handles the full request lifecycle; prerendering does not turn dynamic endpoints into static files.

## What remains dynamic

- island state and effects
- API endpoint requests
- SSR fragment requests
- service-worker caching

Everything else can remain a static file.
