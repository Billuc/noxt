import { NoxtProdServer } from "noxt";
import { handlers as apiHandlers } from "./.cache/api.ts";
import { handlers as ssrHandlers } from "./.cache/ssr.ts";
import { createServer } from "./server.ts";

const server = new NoxtProdServer(createServer, {
  ...apiHandlers,
  ...ssrHandlers,
});
await server.start();
