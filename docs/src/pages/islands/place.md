---
title: Place an island
description: Mount a registered island in a prerendered page and preserve the server-rendered first paint.
section: Islands
route: /islands/place
layout: src/layouts/DocsLayout.tsx
---

Import the island component into a page and pass it to `Island`.

```tsx
import { h } from "preact";
import { Island } from "noxt";
import Counter from "../islands/Counter";

export default function Home() {
  return (
    <html>
      <body>
        <Island
          component={Counter}
          props={{ initial: 0, since: new Date("2026-01-01") }}
        />
      </body>
    </html>
  );
}
```

## Generated marker

The island renders:

- an element with a stable component hash
- serialized props
- server-rendered component markup
- one or more module scripts
- CSS links when the bundle emits CSS

At runtime, the generated script finds every marker for that component and hydrates the existing markup.

## Multiple instances

Place the same island more than once with different props. Every marker is hydrated by the same component module, while `data-props` keeps each instance independent.

## Registration failure

If the component was not discovered as an island, `Island` throws with a message naming the component. Confirm that the file is under `src/islands` and that island steps run before page prerendering.

## SSR failure boundary

If an island throws during prerendering, its error boundary removes only that island's server markup. The client can still render or hydrate it later.
