---
title: Development loop
description: Run a rebuilding local server and understand which generated files change.
section: First steps
route: /start/development
layout: src/layouts/DocsLayout.tsx
---

Development mode combines a build command, a file watcher, generated routes, and hot reload.

## Start it

```bash
bun run --feature=DEVEL serve.ts
```

Or define that command as `dev` in `package.json`.

## What happens on save

`NoxtDevServer` watches `src` recursively. It waits through a short debounce, aborts the current build if another change arrives, runs the configured build command, reloads the server routes, and tells connected browsers to refresh.

Island modules are built without production minification and with source maps in development mode.

## Keep generated files out of edits

The watcher watches `src`, not `.cache` or `dist`, which avoids rebuild loops. Make source changes only:

```text
Edit:       src/
Generate:   .cache/
Export:     dist/
```

## Watch the logs

Discovery steps intentionally skip unusable page or island modules. A dev build can finish while logging a skipped route, so read the route count and any `Skipping` or `must default-export` messages before debugging the browser.
