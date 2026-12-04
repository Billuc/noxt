---
title: noxt/runtime
description: Reference browser helpers, data fetching, shared signals, and context utilities.
section: Reference
route: /reference/runtime
layout: src/layouts/DocsLayout.tsx
---

`noxt/runtime` is the public browser-oriented entry point.

## Context and utilities

- `useUtilsContext()`
- `UtilsContext`
- `NoxtContextDefinitions`

## API and SSR

- `makeApiFn(base?)`
- `getApiHandlers(apiMap, base?)`
- `useApi(endpointCaller, input, options?)`
- `makeSSRFn(base?)`
- `makeSSRUrlFn(base?)`
- `getSSRHandlers(ssrMap, base?)`

## Fetching

- `requestFrom(url, options?, signal?)`
- `useAsync(input, asyncFn)`
- `FetchError`
- `UseFetchReturn`
- `HttpMethod`

`useAsync()` starts loading immediately, aborts a prior request when input changes, ignores abort errors in state, and returns:

```ts
{
  data: T | null;
  loading: boolean;
  error: Error | null;
  refresh(): Promise<T | null>;
}
```

## State

`sharedSignal(key, initialValue)` returns a global keyed Preact `Signal`.

## Link types

`PageFunction` and `AssetFunction` are re-exported for project helpers and adapters.
