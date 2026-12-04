---
title: noxt/ssr
description: Reference the HTML-fragment builders, route type, and discovery functions.
section: Reference
route: /reference/ssr
layout: src/layouts/DocsLayout.tsx
---

`noxt/ssr` exports `query`, `mutation`, `SSRRoute`, `discoverSSRRoutes`, and `generateSSRFile`, plus route builder and definition types.

## `query()`

```ts
query()
  .input(searchParamSchema)
  .route(handler)
```

## `mutation()`

```ts
mutation()
  .input(bodySchema)
  .route(handler)
```

## Handler

```ts
type SSRHandler<TInput> = (context: {
  input: TInput;
  request: Request;
  response: ResponseInit;
}) => ComponentChildren | Promise<ComponentChildren>;
```

The returned Preact content is rendered to an HTML fragment string.

## `SSRRoute`

```ts
class SSRRoute<TInput> {
  input: Struct<TInput>;
  handler(request: Request): Promise<Response>;
}
```

## Runtime types

`SSRFunction` creates an input-taking caller that resolves to `string`. `SSRUrlFunction` constructs the request URL for a route, method, and input.
