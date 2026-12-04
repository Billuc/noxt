import { feature } from "bun:bundle";
import { NoxtDevServer, NoxtProdServer, type RouteHandlers } from "noxt";

const base = Bun.env.NOXT_BASE ?? "";
const port = Number(Bun.env.PORT ?? 3000);

const createServer = async ({ routes }: { routes: RouteHandlers<any> }) => {
  const server = Bun.serve({ port, routes });
  console.log(
    `Noxt docs serving at http://localhost:${port}${base} (${Object.keys(routes).length} routes)`,
  );
  return server;
};

if (feature("DEVEL")) {
  const server = new NoxtDevServer(["bun", "./build.ts"], createServer);
  await server.start();
} else {
  const server = new NoxtProdServer(createServer);
  await server.start();
}
