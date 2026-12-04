---
title: Validation and errors
description: Understand query coercion, invalid requests, handler failures, and schema responsibilities.
section: Server data
route: /server/validation
layout: src/layouts/DocsLayout.tsx
---

Noxt uses Superstruct schemas for endpoint input and generated client types.

## Query values

`query()` receives `URLSearchParams` and converts declared string, number, boolean, and array fields.

Arrays use repeated values. Scalar fields select the first repeated value.

Numbers use `parseFloat`. Booleans accept exact `true` as true and treat other strings as false. If a route needs stricter external-input semantics, validate the converted value with additional application logic.

## Request failures

- Input decoding or validation failure: `400 Bad argument`
- Handler failure: `500 Internal Server Error`

Errors are logged with request route and method context.

## Output schemas

For APIs, `.output(schema)` drives generated client types. The builder does not validate the handler's successful result against the schema at runtime.

```ts
.output(s.object({ id: s.number() }))
.endpoint(() => ({ id: "not a number" }))
```

TypeScript rejects this mismatch. JavaScript, an explicit escape hatch, or any data cast after the type boundary still requires careful application-level validation.

## Client errors

Generated callers throw `FetchError` for any non-successful response, so status handling belongs to the island or page code making the request.
