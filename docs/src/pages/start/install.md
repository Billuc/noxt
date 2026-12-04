---
title: Installation
description: Prepare Bun, TypeScript, Preact, and a local link when developing against the Noxt repository.
section: First steps
route: /start/install
layout: src/layouts/DocsLayout.tsx
---

## Prerequisites

- Node + npm or Bun

## Installation

```bash
npm add git+https://github.com/Billuc/noxt.git
bun add git+https://github.com/Billuc/noxt.git
```

## Working inside this repository

The demo and docs projects install dependencies and create a local `node_modules/noxt` junction on Windows:

```bash
cd docs
bun install
```

The `postinstall` script points that project at the repository root, avoiding a copied `file:` dependency.

## TypeScript configuration

Use strict settings and include generated dot-directory modules:

```json
{
  "include": ["src", ".cache/**/*.ts"]
}
```

The explicit `.cache/**/*.ts` entry matters because many TypeScript include patterns ignore dot-directories.
