---
title: Create an island
description: Turn a Preact component into a small, separately bundled client module.
section: Islands
route: /islands/create
layout: src/layouts/DocsLayout.tsx
---

Place an interactive Preact component in `src/islands` and default-export it.

```tsx
import { h } from "preact";
import { useState } from "preact/hooks";

export interface CounterProps {
  initial: number;
  since: Date;
}

export default function Counter({ initial, since }: CounterProps) {
  const [count, setCount] = useState(initial);

  return (
    <button onClick={() => setCount((value) => value + 1)}>
      {count} since {since.toLocaleDateString()}
    </button>
  );
}
```

The island itself remains an ordinary Preact component. No special wrapper is required.

## Discovery

Run `discoverIslands()` and `prerenderIslands()` before prerendering pages:

```ts
.with(discoverIslands)
.with(prerenderIslands)
```

Noxt discovers supported source files, verifies their default exports, generates entry scripts, and bundles the resulting browser modules with esbuild.

## Build modes

Set `NOXT_MODE=dev` for readable bundles and source maps. Other builds are minified and use code splitting.

## Props

Island props must match the component type. Noxt serializes them with `devalue`, which supports richer values than JSON, including `Date`.
