import { readFile, Path } from "./fs";
import type {
  NoxtServer,
  RouteHandler,
  RouteHandlers,
  ServerImplementation,
} from "./types";
import { stat, watch } from "node:fs/promises";
import path from "node:path";

import { fileURLToPath, pathToFileURL } from "node:url";
import { spawn } from "node:child_process";
import { debounce } from "./utils";
import type { FileChangeInfo } from "node:fs/promises";
import { lookup } from "mrmime";

class BuildAbortError extends Error {
  constructor() {
    super("Aborted !");
    this.name = "BuildAbortError";
  }
}

export const HMR_ENDPOINT = "/__noxt_hmr";

const HMR_CLIENT_SCRIPT =
  '<script>new EventSource("' +
  HMR_ENDPOINT +
  '").onmessage=()=>location.reload()</script>';

function injectHmrClient(html: string): string {
  if (html.includes(HMR_CLIENT_SCRIPT)) return html;

  if (/<\/body\s*>/i.test(html)) {
    return html.replace(/<\/body\s*>/i, HMR_CLIENT_SCRIPT + "</body>");
  }
  return html;
}

function wrapHtmlHandler(handler: RouteHandler): RouteHandler {
  return async (request: Request) => {
    const response = await handler(request);
    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.toLowerCase().includes("text/html")) {
      return response;
    }

    const html = await response.text();
    const headers = new Headers(response.headers);
    headers.delete("content-length");
    return new Response(injectHmrClient(html), {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  };
}

export class HmrManager {
  private clients = new Set<ReadableStreamDefaultController<Uint8Array>>();
  private encoder = new TextEncoder();

  private createEventStream(): ReadableStream<Uint8Array> {
    let client: ReadableStreamDefaultController<Uint8Array> | undefined;

    return new ReadableStream<Uint8Array>({
      start: (controller) => {
        client = controller;
        this.clients.add(controller);
        controller.enqueue(this.encoder.encode(": connected\n\n"));
      },
      cancel: () => {
        if (client) this.clients.delete(client);
      },
    });
  }

  public wrapRoutes(routes: RouteHandlers<any>): RouteHandlers<any> {
    const wrapped: RouteHandlers<any> = {};

    for (const [route, methods] of Object.entries(routes)) {
      const wrappedMethods: Record<string, RouteHandler> = {};
      for (const [method, handler] of Object.entries(methods)) {
        wrappedMethods[method] =
          method === "GET" ? wrapHtmlHandler(handler) : handler;
      }
      wrapped[route] = wrappedMethods;
    }

    wrapped[HMR_ENDPOINT] = {
      GET: () =>
        new Response(this.createEventStream(), {
          headers: {
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache, no-transform",
            Connection: "keep-alive",
            "X-Accel-Buffering": "no",
          },
        }),
    };

    return wrapped;
  }

  public broadcastReload(): void {
    const payload = this.encoder.encode("data: reload\n\n");
    for (const controller of this.clients) {
      try {
        controller.enqueue(payload);
      } catch {
        this.clients.delete(controller);
      }
    }
  }
}

/** Imports an optional generated development module, or null when absent. */
async function tryImportDevModule<T extends any = any>(
  filepath: Path,
): Promise<T | null> {
  try {
    await stat(filepath.absolute);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }

  const importPath =
    pathToFileURL(filepath.absolute).href + "?t=" + performance.now();
  try {
    return (await import(importPath)) as T;
  } catch (error) {
    const contextualError = new Error(
      `Failed to load generated routes from "${filepath.absolute}". Check the source files it was generated from.`,
      { cause: error },
    );
    console.error(contextualError);
    throw contextualError;
  }
}

async function readRouteManifest(
  routesFile: string,
): Promise<Record<string, string>> {
  const routesStr = await readFile(routesFile);
  return JSON.parse(routesStr) as Record<string, string>;
}

function addStaticRoutes(
  handlers: RouteHandlers<any>,
  routesJson: Record<string, string>,
  resolveFile: (file: string) => string,
): RouteHandlers<any> {
  for (const [url, file] of Object.entries(routesJson)) {
    handlers[url] = {
      GET: async () => {
        const resolvedFile = resolveFile(file);
        const content = await readFile(resolvedFile);
        return new Response(content, {
          headers: {
            "Content-Type": lookup(resolvedFile) || "application/octet-stream",
          },
        });
      },
    };
  }
  return handlers;
}

async function importDevRoutes(): Promise<RouteHandlers<any>> {
  let handlers: RouteHandlers<any> = {};

  const apis = await tryImportDevModule(Path.fromCwd(".cache/api.ts"));
  if (apis) {
    handlers = { ...handlers, ...apis.handlers };
  }

  const ssr = await tryImportDevModule(Path.fromCwd(".cache/ssr.ts"));
  if (ssr) {
    handlers = { ...handlers, ...ssr.handlers };
  }

  const routesFile = Path.fromCwd(".cache/routes.json").absolute;
  const routesJson = await readRouteManifest(routesFile);
  return addStaticRoutes(handlers, routesJson, (file) => path.resolve(file));
}

async function importProductionRoutes(
  applicationHandlers: RouteHandlers<any>,
  serverDir: string,
): Promise<RouteHandlers<any>> {
  const routesJson = await readRouteManifest(
    path.join(serverDir, "routes.json"),
  );
  const clientDir = path.resolve(serverDir, "..", "client");
  return addStaticRoutes(
    { ...applicationHandlers },
    routesJson,
    (file) => path.resolve(clientDir, file),
  );
}

export class NoxtDevServer implements NoxtServer {
  private abortController: AbortController;
  private server: ServerImplementation | undefined;
  private hmr = new HmrManager();

  constructor(
    private buildCommand: string[],
    private createServer: (data: {
      routes: RouteHandlers<any>;
    }) => Promise<ServerImplementation>,
  ) {
    this.abortController = new AbortController();
    this.server = undefined;
  }

  private async restartServer() {
    if (!this.server) {
      throw new Error(
        "Could not reload the server since it hasn't been started !",
      );
    }

    const routes = this.hmr.wrapRoutes(await importDevRoutes());
    this.server = await this.server.reload({ routes });
    this.hmr.broadcastReload();
  }

  private async buildProject(): Promise<void> {
    this.abortController.abort();
    this.abortController = new AbortController();
    const abortController = this.abortController;

    console.log("Building...");
    const buildStep = spawn(this.buildCommand[0]!, this.buildCommand.slice(1), {
      stdio: "inherit",
      signal: abortController.signal,
    });
    await new Promise<void>((resolve, reject) => {
      buildStep.once("error", (error) => {
        if (abortController.signal.aborted) {
          reject(new BuildAbortError());
        } else {
          reject(error);
        }
      });
      buildStep.once("close", (code, signal) => {
        if (abortController.signal.aborted || signal) {
          reject(new BuildAbortError());
        } else if (code !== 0) {
          reject(new Error("Build failed !"));
        } else {
          resolve();
        }
      });
    });
  }

  private async onFileChange(fc: FileChangeInfo<string>) {
    console.log(
      fc.filename +
        " changed ! Rebuilding the project and restarting the server...",
    );
    try {
      await this.buildProject();
    } catch (err) {
      if (!(err instanceof BuildAbortError)) throw err;
      return;
    }
    await this.restartServer();
  }

  private async startServer() {
    await this.buildProject();
    const routes = this.hmr.wrapRoutes(await importDevRoutes());
    this.server = await this.createServer({ routes });

    const watcher = watch("src", {
      recursive: true,
    });
    const onEvent = debounce(this.onFileChange.bind(this), 200);

    for await (const ev of watcher) {
      onEvent(ev);
    }
  }

  public async start() {
    await this.startServer();
  }
}

export class NoxtProdServer implements NoxtServer {
  constructor(
    private createServer: (data: {
      routes: RouteHandlers<any>;
    }) => Promise<ServerImplementation>,
    private applicationHandlers: RouteHandlers<any>,
  ) {}

  private async startServer() {
    const serverDir = path.dirname(fileURLToPath(import.meta.url));
    const routes = await importProductionRoutes(
      this.applicationHandlers,
      serverDir,
    );
    await this.createServer({ routes });
  }

  public async start() {
    await this.startServer();
  }
}
