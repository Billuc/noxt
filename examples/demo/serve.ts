import {
  NoxtDevServer,
  NoxtProdServer,
  type RouteHandlers,
} from "noxt";
import { handlers as apiHandlers } from "./.cache/api.ts";
import { handlers as ssrHandlers } from "./.cache/ssr.ts";
import { createNodeServer } from "./node-server.ts";

const base = process.env.NOXT_BASE ?? "";
const port = Number(process.env.PORT ?? 3000);
const dev = process.env.NOXT_MODE === "dev";

const createServer = async ({ routes }: { routes: RouteHandlers<any> }) => {
  console.log(
    `Demo serving at http://localhost:${port}${base} (${Object.keys(routes).length} routes)`,
  );
  return createNodeServer({ routes, port });
};

if (dev) {
  const server = new NoxtDevServer(["bun", "./build.ts"], createServer);
  await server.start();
} else {
  const server = new NoxtProdServer(createServer, {
    ...apiHandlers,
    ...ssrHandlers,
  });
  await server.start();
}
