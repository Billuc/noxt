---
title: noxt/api
description: Reference the endpoint builders, handler context, and generated endpoint types.
section: Reference
route: /reference/api
layout: src/layouts/DocsLayout.tsx
---

`noxt/api` exports `query`, `mutation`, `APIEndpoint`, `discoverAPIs`, and `generateAPIFile`, plus builder and definition types.

## `query()`

```ts
query()
  .input(searchParamSchema)
  .output(outputSchema)
  .endpoint(handler)
```

The input starts as `s.object({})`; the output starts as `s.literal(null)`.

## `mutation()`

```ts
mutation()
  .input(bodySchema)
  .output(outputSchema)
  .endpoint(handler)
```

Input and output initially use `s.literal(null)`.

## Handler

```ts
type APIHandler<TInput, TOutput> = (context: {
  input: TInput;
  request: Request;
  response: ResponseInit;
}) => TOutput | Promise<TOutput>;
```

## `APIEndpoint`

```ts
class APIEndpoint<TInput, TOutput> {
  input: Struct<TInput>;
  output: Struct<TOutput>;
  handler(request: Request): Promise<Response>;
}
```

The `handler` member is used by `getApiHandlers()` to expose endpoint functions as route handlers.

## Discovery

`discoverAPIs()` discovers files below `src/api` and recognized HTTP method exports. `generateAPIFile()` writes the project API map and generated type augmentation.
