---
title: Glossary
description: Short definitions for the vocabulary used throughout the framework and manual.
section: Reference
route: /reference/glossary
layout: src/layouts/DocsLayout.tsx
---

## Base path

A public URL prefix, such as `/docs`, added to generated links and route-map keys.

## Build pipeline

The ordered chain that discovers source files, generates utilities, prerenders pages, and exports output.

## Endpoint

A validated Fetch handler for an API method. It serializes successful output with `devalue`.

## Fragment

A small Preact-rendered piece of HTML returned by an SSR route rather than by a complete page.

## Island

A Preact component with an explicit browser bundle and marker in prerendered HTML. It can hydrate server output or render only in the client.

## Page

A Preact or Markdown file under `src/pages`, prerendered to an HTML document.

## Prerender

Render page output at build time rather than waiting for a browser or incoming request.

## Route map

The generated mapping from public URLs to files and dynamic handlers consumed by the Noxt server.

## Shared signal

A keyed Preact signal shared by island instances in the same runtime.

## Static export

Files copied to `dist` for a conventional static host.

## Superstruct

The schema library used by Noxt's endpoint builders for input and output type definitions and request-input validation.
