import http, { type IncomingMessage } from "node:http";
import { Readable } from "node:stream";
import type { ReadableStream as NodeReadableStream } from "node:stream/web";
import type { RouteHandlers, ServerImplementation } from "noxt";

async function toFetchRequest(
  request: IncomingMessage,
  url: URL,
): Promise<Request> {
  const method = request.method ?? "GET";
  const headers = new Headers();
  for (const [name, value] of Object.entries(request.headers)) {
    if (typeof value === "string") headers.set(name, value);
    if (Array.isArray(value)) {
      for (const item of value) headers.append(name, item);
    }
  }

  const chunks: Buffer[] = [];
  for await (const chunk of request) chunks.push(Buffer.from(chunk));
  const body =
    method === "GET" || method === "HEAD" || chunks.length === 0
      ? undefined
      : new Uint8Array(Buffer.concat(chunks));
  return new Request(url, { method, headers, body });
}

/**
 * Serves Noxt routes with a loopback Node HTTP server.
 *
 * @param options - Initial routes and the listening port.
 * @param options.routes - Route handlers supplied by Noxt.
 * @param options.port - TCP port on which to listen.
 * @returns A server implementation supporting route replacement on reload.
 */
export async function createNodeServer({
  routes,
  port,
}: {
  routes: RouteHandlers<any>;
  port: number;
}): Promise<ServerImplementation> {
  let currentRoutes = routes;
  const server = http.createServer(async (request, response) => {
    try {
      const url = new URL(
        request.url ?? "/",
        `http://${request.headers.host ?? "localhost"}`,
      );
      const handler = currentRoutes[url.pathname]?.[request.method ?? "GET"];
      if (!handler) {
        response.writeHead(404);
        response.end("Not Found");
        return;
      }

      const result = await handler(await toFetchRequest(request, url));
      result.headers.forEach((value, name) => response.setHeader(name, value));
      response.writeHead(result.status);
      if (request.method === "HEAD" || !result.body) {
        response.end();
        return;
      }
      const body = Readable.fromWeb(
        result.body as unknown as NodeReadableStream,
      );
      body.on("error", (error) => response.destroy(error));
      body.pipe(response);
    } catch (error) {
      console.error(error);
      if (!response.headersSent) response.writeHead(500);
      response.end("Internal Server Error");
    }
  });

  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, "127.0.0.1", () => {
      server.off("error", reject);
      resolve();
    });
  });

  const implementation: ServerImplementation = {
    reload: async ({ routes: nextRoutes }) => {
      currentRoutes = nextRoutes;
      return implementation;
    },
  };
  return implementation;
}
