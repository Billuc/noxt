---
title: SSR fragments
description: Request server-rendered Preact HTML without rendering a complete page.
section: Server data
route: /server/ssr-fragments
layout: src/layouts/DocsLayout.tsx
---

SSR routes return HTML fragments rather than typed data values.

```ts
import { h } from "preact";
import { query } from "noxt/ssr";
import * as s from "superstruct";

export const GET = query()
  .input(s.object({ name: s.string() }))
  .route(({ input }) => h("p", {}, `Hello ${input.name}`));
```

`src/ssr/greeting.ts` becomes `GET /ssr/greeting`.

## Fetch a fragment

```ts
const { ssr, ssrUrl } = useUtilsContext();

const html = await ssr("/ssr/greeting", "GET")({ name: "Ada" });
const url = ssrUrl("/ssr/greeting", "GET", { name: "Ada" });
```

`ssr()` returns a string. `ssrUrl()` builds a browser or link URL from the route and input.

## Mutations

SSR mutations follow the same API input protocol, but render their Preact result as a fragment:

```ts
export const POST = mutation()
  .input(s.object({ name: s.string() }))
  .route(({ input }) => h("p", {}, `Hi ${input.name}`));
```

## HTML trust boundary

Returned strings are HTML. Insert only fragments whose output is controlled by your application. Use `dangerouslySetInnerHTML` cautiously and escape untrusted text when composing it.
