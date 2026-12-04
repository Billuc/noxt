---
title: API endpoints
description: Define validated, typed HTTP handlers from files under src/api.
section: Server data
route: /server/api-endpoints
layout: src/layouts/DocsLayout.tsx
---

Import endpoint builders from `noxt/api`. Export one builder result for each HTTP method in the file.

```ts
import { query } from "noxt/api";
import * as s from "superstruct";

export const GET = query()
  .input(s.object({ limit: s.optional(s.number()) }))
  .output(s.object({ title: s.string() }))
  .endpoint(({ input, request, response }) => {
    response.status = 200;
    return { title: `Limit ${input.limit ?? 10}` };
  });
```

`src/api/posts.ts` becomes `GET /api/posts`.

## Mutations

Use `mutation()` for `POST`, `PUT`, `DELETE`, or `PATCH`. Mutation input comes from a `devalue`-encoded request body.

```ts
export const POST = mutation()
  .input(s.object({ title: s.string() }))
  .output(s.object({ id: s.number() }))
  .endpoint(({ input, response }) => {
    response.status = 201;
    return { id: 1 };
  });
```

## Handler context

Every endpoint callback receives:

- `input`: the decoded and validated value
- `request`: the original Fetch `Request`
- `response`: a mutable `ResponseInit`

Set status and headers on `response`. Successful output is serialized with `devalue`.

## Supported methods

The discovery step recognizes `GET`, `POST`, `PUT`, `DELETE`, and `PATCH` exports that are `APIEndpoint` instances.
