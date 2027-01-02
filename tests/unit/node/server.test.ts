import { afterEach, describe, expect, it } from "../../test-utils.ts";
import { createNodeServer, type NodeServer } from "noxt/node";
import type { RouteHandlers } from "../../../src/core/types";

let server: NodeServer | undefined;

afterEach(async () => {
  await server?.close();
  server = undefined;
});

async function startServer(routes: RouteHandlers<any>): Promise<string> {
  server = await createNodeServer({ routes, port: 0 });
  const port = server.port;
  if (port === null) throw new Error("The test server did not expose a port");
  return `http://127.0.0.1:${port}`;
}

describe("NodeServer", () => {
  it("converts Node requests and Fetch responses", async () => {
    const baseUrl = await startServer({
      "/echo": {
        POST: async (request) =>
          new Response(await request.text(), {
            status: 201,
            headers: {
              "x-reply": request.headers.get("x-test") ?? "missing",
            },
          }),
      },
    });

    const response = await fetch(`${baseUrl}/echo`, {
      method: "POST",
      headers: { "x-test": "present" },
      body: "hello",
    });

    expect(response.status).toBe(201);
    expect(response.headers.get("x-reply")).toBe("present");
    expect(await response.text()).toBe("hello");
  });

  it("streams response bodies", async () => {
    const encoder = new TextEncoder();
    const baseUrl = await startServer({
      "/stream": {
        GET: () => {
          const body = new ReadableStream<Uint8Array>({
            start(controller) {
              controller.enqueue(encoder.encode("connected"));
            },
          });
          return new Response(body);
        },
      },
    });

    const response = await fetch(`${baseUrl}/stream`, {
      signal: AbortSignal.timeout(5000),
    });
    const reader = response.body!.getReader();
    const first = await reader.read();

    expect(response.status).toBe(200);
    expect(first.done).toBe(false);
    expect(new TextDecoder().decode(first.value)).toBe("connected");
    await reader.cancel();
  });

  it("reloads routes without replacing the server", async () => {
    const baseUrl = await startServer({
      "/version": { GET: () => new Response("one") },
    });
    expect(await (await fetch(`${baseUrl}/version`)).text()).toBe("one");

    const reloaded = await server!.reload({
      routes: { "/version": { GET: () => new Response("two") } },
    });

    expect(reloaded).toBe(server);
    expect(await (await fetch(`${baseUrl}/version`)).text()).toBe("two");
  });
});
