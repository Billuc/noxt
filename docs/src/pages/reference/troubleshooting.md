---
title: Troubleshooting
description: Diagnose missing pages, untyped helpers, skipped islands, failed requests, and deployment mismatches.
section: Reference
route: /reference/troubleshooting
layout: src/layouts/DocsLayout.tsx
---

## A page is missing

Check that:

- it is below `src/pages`
- its extension is supported
- a code page has a default function component
- the layout path resolves from the project root
- the build log did not print `Skipping page`
- another page does not claim the same route

## `page()` or `asset()` rejects a value

Run the appropriate discovery and generation step. Then verify that `.cache/**/*.ts` is included in TypeScript.

## An island is not registered

Place it in `src/islands`, default-export a function component, and run island discovery before page prerendering.

## Hydration differs

Avoid browser-only values in normal island render output. Use `client:only` when server markup cannot be stable. Also confirm serialized props can be represented by `devalue`.

## An API returns 400

For query endpoints, check required fields and coercion. For mutation endpoints, confirm the client sends Noxt's `devalue` body rather than ordinary JSON.

## `useAsync()` repeatedly refreshes

Give `input` stable identity. `useApi()` memoizes its request key from `JSON.stringify([input, options])`, so avoid recreating expensive structures when values have not changed.

## Static links work locally but not on a host

Check directory-index support and verify the build used the same base path as the deployment prefix.

## Old pages remain after a rename

Noxt does not clear stale `.cache` or `dist` entries automatically. Clean those generated directories before a release build.
