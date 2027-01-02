import type { RouteHandlers } from "noxt";
import { createNodeServer } from "noxt/node";

const base = process.env.NOXT_BASE ?? "";
const port = Number(process.env.PORT ?? 3000);

/**
 * Creates the demo HTTP server with its logging and environment configuration.
 *
 * @param data - Routes supplied by the Noxt development or production server.
 * @param data.routes - Routes to serve.
 * @returns The listening Node server.
 */
export async function createServer({
  routes,
}: {
  routes: RouteHandlers<any>;
}) {
  console.log(
    `Demo serving at http://localhost:${port}${base} (${Object.keys(routes).length} routes)`,
  );
  return createNodeServer({ routes, port });
}
