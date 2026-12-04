---
title: API clients
description: Call generated endpoints with inferred input and output types.
section: Server data
route: /server/api-clients
layout: src/layouts/DocsLayout.tsx
---

Generated definitions let `api()` select the route and method at type-check time.

```ts
const { api } = useUtilsContext();

const loadPosts = api("/api/posts", "GET");
const result = await loadPosts(
  { limit: 10, published: true },
  { headers: { "X-Request-Id": "docs" } },
  abortSignal,
);
```

The final function takes `input`, optional request options, and an optional `AbortSignal`.

## GET inputs

GET input becomes URL search parameters. Arrays become repeated keys:

```text
?tags=guide&tags=advanced
```

## Mutation inputs

Non-GET input becomes `devalue` body data with `application/x-devalue`. This is Noxt's generated-client protocol, not a generic JSON request contract.

## Errors

Failed HTTP responses throw `FetchError`, whose `response` property contains the original `Response`.

```ts
try {
  await loadPosts({ limit: 10 });
} catch (error) {
  if (error instanceof FetchError) {
    console.error(error.response.status);
  }
}
```

## Reactively fetching

Inside an island, use `useApi()` to get `data`, `loading`, `error`, and `refresh`.

```ts
const { data, loading, error, refresh } = useApi(loadPosts, { limit: 10 });
```
