process.env.NOXT_MODE = "dev";

const [{ NoxtDevServer }, { createServer }] = await Promise.all([
  import("noxt"),
  import("./server.ts"),
]);

const server = new NoxtDevServer(["bun", "./build.ts"], createServer);
await server.start();
