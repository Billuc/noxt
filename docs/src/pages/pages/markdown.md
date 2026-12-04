---
title: Markdown pages
description: Write content pages with Micromark Markdown and optional YAML frontmatter.
section: Pages
route: /pages/markdown
layout: src/layouts/DocsLayout.tsx
---

A `.md` file under `src/pages` becomes a route. Noxt parses optional YAML frontmatter, converts the body to HTML with Micromark, and places that HTML in a Preact layout.

```markdown
---
title: Installation
layout: src/layouts/DocsLayout.tsx
---

# Install Noxt

Use **normal Markdown** for the body.
```

## Frontmatter delimiter

Frontmatter must begin at the first character with:

```text
---
```

Close it with another three-hyphen line. Invalid YAML causes that page build to fail and the page is skipped.

## Body behavior

The Markdown body becomes HTML after the layout is rendered. Use semantic headings, lists, code fences, links, and tables. Layout children receive a placeholder that is replaced with the generated HTML.

## Layout paths

The `layout` path resolves from the project working directory, not from the Markdown file:

```yaml
layout: src/layouts/DocsLayout.tsx
```

Without `layout`, Noxt uses a minimal `<html><body>` wrapper.
