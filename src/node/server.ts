import http, {
  type IncomingMessage,
  type ServerResponse,
} from "node:http";
import type { RouteHandlers, ServerImplementation } from "../core/types";
import { toFetchRequest } from "./request";
import { toOutgoingMessage } from "./response";

/** A reloadable Noxt server backed by `node:http`. */
export class NodeServer implements ServerImplementation {
  private currentRoutes: RouteHandlers<any>;
  private readonly server: http.Server;

  constructor(routes: RouteHandlers<any>) {
    this.currentRoutes = routes;
    this.server = http.createServer((request, response) => {
      void this.handleRequest(request, response);
    });
  }

  /** Returns the bound TCP port, or null when the server is not listening. */
  get port(): number | null {
    const address = this.server.address();
    return address && typeof address !== "string" ? address.port : null;
  }

  /** Starts the HTTP listener and resolves with this server. */
  async listen(port: number, hostname = "127.0.0.1"): Promise<this> {
    await new Promise<void>((resolve, reject) => {
      this.server.once("error", reject);
      this.server.listen(port, hostname, () => {
        this.server.off("error", reject);
        resolve();
      });
    });
    return this;
  }

  /** Replaces the routes without restarting the HTTP listener. */
  async reload({
    routes,
  }: {
    routes: RouteHandlers<any>;
  }): Promise<this> {
    this.currentRoutes = routes;
    return this;
  }

  /** Stops the listener and closes active connections. */
  async close(): Promise<void> {
    if (!this.server.listening) return;
    await new Promise<void>((resolve, reject) => {
      this.server.close((error) => {
        if (error) reject(error);
        else resolve();
      });
      this.server.closeAllConnections();
    });
  }

  private async handleRequest(
    request: IncomingMessage,
    response: ServerResponse,
  ): Promise<void> {
    try {
      const url = new URL(
        request.url ?? "/",
        `http://${request.headers.host ?? "localhost"}`,
      );
      const method = request.method ?? "GET";
      const handler = this.currentRoutes[url.pathname]?.[method];
      if (!handler) {
        response.writeHead(404);
        response.end("Not Found");
        return;
      }

      const result = await handler(await toFetchRequest(request, url));
      toOutgoingMessage(result, response, method);
    } catch (error) {
      console.error(error);
      if (!response.headersSent) response.writeHead(500);
      response.end("Internal Server Error");
    }
  }
}

/**
 * Creates and starts a Node server for the supplied Noxt routes.
 *
 * @param options - Server routes, port, and optional hostname.
 * @param options.routes - Initial Noxt route handlers.
 * @param options.port - TCP port on which to listen.
 * @param options.hostname - Hostname on which to listen, defaulting to loopback.
 * @returns The listening Node server.
 */
export async function createNodeServer({
  routes,
  port,
  hostname = "127.0.0.1",
}: {
  routes: RouteHandlers<any>;
  port: number;
  hostname?: string;
}): Promise<NodeServer> {
  const server = new NodeServer(routes);
  await server.listen(port, hostname);
  return server;
}
