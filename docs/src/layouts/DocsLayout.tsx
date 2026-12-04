import { h, type ComponentChildren } from "preact";
import { useUtilsContext } from "noxt/runtime";

interface DocsLayoutProps {
  title?: string;
  description?: string;
  section?: string;
  route?: string;
  kind?: "home" | "chapter";
  children?: ComponentChildren;
}

const groups = [
  {
    title: "Orientation",
    pages: [
      { title: "What is Noxt?", route: "/orientation/what-is-noxt" },
      { title: "Design goals", route: "/orientation/goals" },
      { title: "How rendering works", route: "/orientation/rendering" },
      { title: "Project map", route: "/orientation/project-map" },
    ],
  },
  {
    title: "First steps",
    pages: [
      { title: "Installation", route: "/start/install" },
      { title: "First project", route: "/start/first-project" },
      { title: "Development loop", route: "/start/development" },
      { title: "Build and preview", route: "/start/build-and-preview" },
    ],
  },
  {
    title: "Pages",
    pages: [
      { title: "File-based routing", route: "/pages/routing" },
      { title: "Preact pages", route: "/pages/preact" },
      { title: "Markdown pages", route: "/pages/markdown" },
      { title: "Layouts", route: "/pages/layouts" },
      { title: "Assets", route: "/pages/assets" },
    ],
  },
  {
    title: "Islands",
    pages: [
      { title: "Create an island", route: "/islands/create" },
      { title: "Place an island", route: "/islands/place" },
      { title: "Client-only rendering", route: "/islands/client-only" },
      { title: "Shared state", route: "/islands/shared-state" },
    ],
  },
  {
    title: "Server data",
    pages: [
      { title: "API endpoints", route: "/server/api-endpoints" },
      { title: "API clients", route: "/server/api-clients" },
      { title: "SSR fragments", route: "/server/ssr-fragments" },
      { title: "Validation and errors", route: "/server/validation" },
    ],
  },
  {
    title: "Advanced",
    pages: [
      { title: "Typed utilities context", route: "/advanced/context" },
      { title: "Base paths", route: "/advanced/base-paths" },
      { title: "Build pipelines", route: "/advanced/build-pipeline" },
      { title: "Servers", route: "/advanced/servers" },
      { title: "Service worker", route: "/advanced/service-worker" },
      { title: "Deployment", route: "/advanced/deployment" },
    ],
  },
  {
    title: "Reference",
    pages: [
      { title: "Public exports", route: "/reference/exports" },
      { title: "noxt/api", route: "/reference/api" },
      { title: "noxt/ssr", route: "/reference/ssr" },
      { title: "noxt/runtime", route: "/reference/runtime" },
      { title: "Configuration", route: "/reference/configuration" },
      { title: "Troubleshooting", route: "/reference/troubleshooting" },
      { title: "Glossary", route: "/reference/glossary" },
    ],
  },
] as const;

type PageRoute = "/" | (typeof groups)[number]["pages"][number]["route"];
const allPages: { title: string; route: PageRoute }[] = [];

for (const group of groups) {
  for (const item of group.pages) {
    allPages.push(item);
  }
}

function ManualContents({
  route,
  page,
}: {
  route: string;
  page: (route: PageRoute) => string;
}) {
  return (
    <div class="sidebar-panel">
      <a
        class={`sidebar-home${route === "/" ? " is-current" : ""}`}
        href={page("/")}
      >
        Start here
      </a>
      {groups.map((group) => (
        <section class="nav-group">
          <h2>{group.title}</h2>
          <ol>
            {group.pages.map((item) => (
              <li>
                <a
                  class={item.route === route ? "is-current" : undefined}
                  href={page(item.route)}
                  aria-current={item.route === route ? "page" : undefined}
                >
                  {item.title}
                </a>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

function GitHubMark() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      <path
        fill="currentColor"
        fill-rule="evenodd"
        d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"
      />
    </svg>
  );
}

export default function DocsLayout({
  title = "Noxt",
  description,
  section = "Manual",
  route = "/",
  kind = "chapter",
  children,
}: DocsLayoutProps) {
  const { page, asset } = useUtilsContext();
  const current = allPages.findIndex((item) => item.route === route);
  const previous = current > 0 ? allPages[current - 1] : undefined;
  const next =
    current >= 0 && current < allPages.length - 1
      ? allPages[current + 1]
      : undefined;

  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta
          name="description"
          content={description ?? "The Noxt field manual and API reference."}
        />
        <title>{title} — Noxt</title>
        <link rel="icon" href={asset("/assets/mark.svg")} />
        <link rel="stylesheet" href={asset("/assets/manual.css")} />
      </head>
      <body>
        <a class="skip-link" href="#content">
          Skip to content
        </a>
        <header class="site-header">
          <div class="site-header-inner">
            <a class="brand" href={page("/")}>
              <img
                src={asset("/assets/mark.svg")}
                alt=""
                width="26"
                height="26"
              />
              <span>Noxt</span>
            </a>
            <div class="header-actions">
              <a
                class="header-link"
                href="https://github.com/Billuc/noxt"
                aria-label="View source on GitHub"
              >
                <GitHubMark />
                <span class="header-link-text">GitHub</span>
              </a>
            </div>
          </div>
        </header>
        <div class="shell">
          <aside class="sidebar" aria-label="Manual chapters">
            <nav class="sidebar-desktop" aria-label="Manual chapters">
              <ManualContents route={route} page={page} />
            </nav>
            <details class="sidebar-mobile">
              <summary>
                <span>Contents</span>
                <span class="sidebar-mobile-section">{section}</span>
              </summary>
              <ManualContents route={route} page={page} />
            </details>
          </aside>
          <main
            id="content"
            class={`main-content ${kind === "home" ? "main-home" : ""}`}
          >
            <article>
              <p class="eyebrow">{section}</p>
              <h1>{title}</h1>
              <div class="prose">{children}</div>
              {kind === "chapter" ? (
                <nav
                  class="pagination"
                  aria-label="Previous and next chapters"
                >
                  <div class="pagination-slot">
                    {previous ? (
                      <a
                        class="pagination-link pagination-prev"
                        href={page(previous.route)}
                      >
                        <span class="pagination-arrow">←</span>
                        <span class="pagination-text">
                          <span class="pagination-label">Previous</span>
                          <span class="pagination-title">
                            {previous.title}
                          </span>
                        </span>
                      </a>
                    ) : null}
                  </div>
                  <div class="pagination-slot">
                    {next ? (
                      <a
                        class="pagination-link pagination-next"
                        href={page(next.route)}
                      >
                        <span class="pagination-text">
                          <span class="pagination-label">Next</span>
                          <span class="pagination-title">{next.title}</span>
                        </span>
                        <span class="pagination-arrow">→</span>
                      </a>
                    ) : null}
                  </div>
                </nav>
              ) : null}
            </article>
          </main>
        </div>
        <footer class="site-footer">
          <p>
            Noxt is a TypeScript web framework for prerendered pages and
            focused Preact islands.
          </p>
          <p>Apache-2.0 · Source on GitHub</p>
        </footer>
      </body>
    </html>
  );
}
