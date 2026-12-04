---
title: Shared state
description: Coordinate island instances with a keyed Preact signal.
section: Islands
route: /islands/shared-state
layout: src/layouts/DocsLayout.tsx
---

`sharedSignal()` returns one Preact signal for a string key.

```tsx
import { sharedSignal } from "noxt/runtime";

export default function LikeButton() {
  const likes = sharedSignal("guide:likes", 0);

  return (
    <button onClick={() => likes.value++}>
      Like {likes.value}
    </button>
  );
}
```

Two island instances using `guide:likes` update together.

## Key design

Treat keys as global identifiers. Prefix them with the feature that owns them:

```text
catalog:selected-category
preferences:theme
account:notification-count
```

The first call for a key creates the signal. Later `initialValue` arguments are ignored, even if they differ.

## Lifetime

In the browser, signals live in `window.__NOXT_SIGNALS__`. During prerendering, they live in a module-level server map. Use normal component state when the state belongs to only one island instance.

## Serialization

Shared signals are runtime state; they are not automatically embedded in props or persisted across page navigations.
