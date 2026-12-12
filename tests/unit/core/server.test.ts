import { describe, expect, it } from "../../test-utils.ts";
import { mkdir, rm, writeFile } from "node:fs/promises";

import path from "node:path";

import {
  HMR_ENDPOINT,
  HmrManager,
  NoxtDevServer,
  NoxtProdServer,
} from "../../../src/core/server";

import type {
  RouteHandlers,
  ServerImplementation,
} from "../../../src/core/types";

describe("HmrManager", () => {
  it("injects the reload script before the closing body tag", async () => {
    const manager = new HmrManager();
    const routes = manager.wrapRoutes({
      "/": {
        GET: () =>
          new Response("<html><body>Page</body></html>", {
            headers: { "Content-Type": "text/html" },
          }),
      },
    });

    const htmlResponse = await routes["/"]!.GET!(
      new Request("http://localhost/"),
    );
    expect(await htmlResponse.text()).toBe(
      `<html><body>Page<script>new EventSource("${HMR_ENDPOINT}").onmessage=()=>location.reload()</script></body></html>`,
    );
  });

  it("does not inject twice", async () => {
    const manager = new HmrManager();
    const routes = manager.wrapRoutes({
      "/": {
        GET: () =>
          new Response("<html><body>Page</body></html>", {
            headers: { "Content-Type": "text/html" },
          }),
      },
    });
    routes["/"]!.GET = manager.wrapRoutes(routes)["/"]!.GET!;

    const response = await routes["/"]!.GET!(
      new Request("http://localhost/"),
    );
    expect(await response.text()).toBe(
      `<html><body>Page<script>new EventSource("${HMR_ENDPOINT}").onmessage=()=>location.reload()</script></body></html>`,
    );
  });

  it("does not modify HTML without a body tag", async () => {
    const manager = new HmrManager();
    const routes = manager.wrapRoutes({
      "/": {
        GET: () =>
          new Response("<html><main>Page</main></html>", {
            headers: { "Content-Type": "text/html" },
          }),
      },
    });

    const response = await routes["/"]!.GET!(
      new Request("http://localhost/"),
    );
    expect(await response.text()).toBe("<html><main>Page</main></html>");
  });

  it("adds an SSE route and leaves API responses unchanged", async () => {
    const manager = new HmrManager();
    const routes = manager.wrapRoutes({
      "/api": {
        GET: () => new Response("{}", { status: 200 }),
      },
    });

    expect(routes[HMR_ENDPOINT]!.GET).toBeDefined();

    const apiResponse = await routes["/api"]!.GET!(
      new Request("http://localhost/api"),
    );
    expect(await apiResponse.text()).toBe("{}");
  });
});

describe("NoxtDevServer", () => {
  it("reports an aborted build with a build-specific error", async () => {
    const server = new NoxtDevServer(
      [process.execPath, "-e", "setTimeout(() => {}, 30000)"],
      async () => {
        throw new Error("Server creation should not be reached");
      },
    );
    const buildProject = (
      server as unknown as { buildProject: () => Promise<void> }
    ).buildProject.bind(server);
    const build = buildProject();
    const abortController = (
      server as unknown as { abortController: AbortController }
    ).abortController;

    abortController.abort();

    let error: unknown;
    try {
      await build;
    } catch (caught) {
      error = caught;
    }

    expect(error instanceof Error).toBe(true);
    expect((error as Error).name).toBe("BuildAbortError");
  });
});

describe("NoxtProdServer", () => {
  it("loads generated cache modules imported by absolute path", async () => {
    const testDir = path.join(import.meta.dirname, "prod-server-temp");
    await mkdir(path.join(testDir, ".cache"), { recursive: true });
    await writeFile(
      path.join(testDir, ".cache", "api.ts"),
      'export const handlers = { "/api/test": { GET: () => new Response("ok") } };\n',
    );
    await writeFile(path.join(testDir, ".cache", "routes.json"), "{}");

    const previousCwd = process.cwd();
    process.chdir(testDir);
    try {
      let receivedRoutes: RouteHandlers<any> | undefined;
      const implementation: ServerImplementation = {
        reload: async () => implementation,
      };
      const server = new NoxtProdServer(async ({ routes }) => {
        receivedRoutes = routes;
        return implementation;
      });

      await server.start();

      expect(receivedRoutes).toBeDefined();
      const response = await receivedRoutes!["/api/test"]!.GET!(
        new Request("http://localhost/api/test"),
      );
      expect(await response.text()).toBe("ok");
    } finally {
      process.chdir(previousCwd);
      await rm(testDir, { recursive: true, force: true });
    }
  });
});
