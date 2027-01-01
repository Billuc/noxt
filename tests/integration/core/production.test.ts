import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "../../test-utils.ts";
import { spawn, type ChildProcess } from "node:child_process";
import { existsSync } from "node:fs";
import {
  cp,
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  rm,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { discoverAPIs, generateAPIFile } from "../../../src/api/build";
import { generateRouteMap } from "../../../src/core/build";
import { Path } from "../../../src/core/fs";
import { bundleProductionServer } from "../../../src/core/production_build";
import { generateStaticPages } from "../../../src/static/build";
import { discoverSSRRoutes, generateSSRFile } from "../../../src/ssr/build";

const TEST_DIR = path.join(import.meta.dirname, "test-production-project");
const originalCwd = process.cwd();
let child: ChildProcess | undefined;
let temporaryDirs: string[] = [];

async function writeFixtureFile(
  relativePath: string,
  content: string,
): Promise<string> {
  const absolutePath = path.join(TEST_DIR, relativePath);
  await mkdir(path.dirname(absolutePath), { recursive: true });
  await writeFile(absolutePath, content);
  return absolutePath;
}

async function writeGeneratedModules() {
  await writeFixtureFile(
    "src/api/test.ts",
    `import { query } from "noxt/api";
import * as s from "superstruct";
export const GET = query()
  .output(s.string())
  .endpoint(() => "api ok");
`,
  );
  await writeFixtureFile(
    "src/ssr/test.ts",
    `import { query } from "noxt/ssr";
export const GET = query().route(() => "ssr ok");
`,
  );
  const { endpointEntries } = await discoverAPIs();
  await generateAPIFile({ endpointEntries });
  const { ssrRouteEntries } = await discoverSSRRoutes();
  await generateSSRFile({ ssrRouteEntries });
}

async function writeServeScript() {
  await writeFixtureFile(
    "serve.ts",
    `import http from "node:http";
import { writeFileSync } from "node:fs";
import { NoxtProdServer } from "noxt";
import { handlers as apiHandlers } from "./.cache/api.ts";
import { handlers as ssrHandlers } from "./.cache/ssr.ts";

const server = new NoxtProdServer(async ({ routes }) => {
  const customRoutes = {
    ...routes,
    "/serve-script": {
      GET: () => new Response("custom serve script", {
        headers: { "x-custom": "preserved" },
      }),
    },
  };
  const httpServer = http.createServer(async (request, response) => {
    const url = new URL(request.url ?? "/", "http://localhost");
    const handler = customRoutes[url.pathname]?.GET;
    if (!handler) {
      response.writeHead(404);
      response.end("not found");
      return;
    }
    const result = await handler(new Request(url));
    response.writeHead(result.status, Object.fromEntries(result.headers));
    response.end(Buffer.from(await result.arrayBuffer()));
  });
  await new Promise((resolve) => httpServer.listen(0, "127.0.0.1", resolve));
  const address = httpServer.address();
  if (!address || typeof address === "string") {
    throw new Error("The test server did not expose a port");
  }
  writeFileSync(process.env.NOXT_TEST_PORT_FILE, String(address.port));
  const implementation = { reload: async () => implementation };
  return implementation;
}, { ...apiHandlers, ...ssrHandlers });

await server.start();
`,
  );
}

async function stopChild() {
  if (!child || child.exitCode !== null || child.signalCode !== null) return;
  const exited = new Promise<void>((resolve) => {
    child!.once("exit", () => resolve());
  });
  child.kill();
  await exited;
  child = undefined;
}

describe("production build", () => {
  beforeEach(async () => {
    process.chdir(originalCwd);
    await rm(TEST_DIR, { recursive: true, force: true });
    await mkdir(TEST_DIR, { recursive: true });
    temporaryDirs = [];
    process.chdir(TEST_DIR);
  });

  afterEach(async () => {
    process.chdir(originalCwd);
    await stopChild();
    await rm(TEST_DIR, { recursive: true, force: true });
    await Promise.all(
      temporaryDirs.map((dir) => rm(dir, { recursive: true, force: true })),
    );
  });

  it("runs a relocated bundle independently of the project and working directory", async () => {
    await writeGeneratedModules();
    await writeServeScript();
    const pageFile = await writeFixtureFile(
      "src/pages/index.html",
      "<h1>production</h1>",
    );
    const assetFile = await writeFixtureFile(
      "src/assets/message.txt",
      "asset ok",
    );
    const pages = [{ url: "/", file: Path.fromAbsolute(pageFile) }];
    const assets = [
      { url: "/assets/message.txt", file: Path.fromAbsolute(assetFile) },
    ];
    await generateStaticPages({ pages, islands: [], assets });
    const serviceWorkerFile = Path.fromRelative("dist/client/sw.js");
    await writeFile(serviceWorkerFile.absolute, "service worker ok");
    await generateRouteMap({
      pages,
      islands: [],
      assets,
      serviceWorkerFile,
    });

    const { serverFile } = await bundleProductionServer({
      serveScript: "serve.ts",
    });

    expect(serverFile.absolute).toBe(
      path.join(TEST_DIR, "dist", "server", "index.js"),
    );
    expect(existsSync(serverFile.absolute)).toBe(true);
    expect(
      JSON.parse(
        await readFile(
          path.join(TEST_DIR, "dist", "server", "routes.json"),
          "utf8",
        ),
      ),
    ).toEqual({
      "/": "index.html",
      "/assets/message.txt": path.join("assets", "message.txt"),
      "/sw.js": "sw.js",
    });
    expect(
      (await readdir(path.join(TEST_DIR, "dist", "server"))).sort(),
    ).toEqual(["index.js", "routes.json"]);

    const relocationDir = await mkdtemp(
      path.join(tmpdir(), "noxt-production-"),
    );
    temporaryDirs.push(relocationDir);
    const relocatedDist = path.join(relocationDir, "dist");
    const workingDir = path.join(relocationDir, "working");
    const portFile = path.join(relocationDir, "port");
    await cp(path.join(TEST_DIR, "dist"), relocatedDist, { recursive: true });
    await mkdir(workingDir);
    process.chdir(originalCwd);
    await rm(TEST_DIR, { recursive: true, force: true });

    let stderr = "";
    child = spawn(
      process.execPath,
      [path.join(relocatedDist, "server", "index.js")],
      {
        cwd: workingDir,
        env: { ...process.env, NOXT_TEST_PORT_FILE: portFile },
        stdio: ["ignore", "ignore", "pipe"],
      },
    );
    child.stderr?.on("data", (chunk: Buffer) => {
      stderr += chunk.toString();
    });

    try {
      await vi.waitFor(() => {
        if (child && (child.exitCode !== null || child.signalCode !== null)) {
          throw new Error(`Production server exited: ${stderr}`);
        }
        expect(existsSync(portFile)).toBe(true);
      }, 5000);
      const port = Number(await readFile(portFile, "utf8"));
      const baseUrl = `http://127.0.0.1:${port}`;
      const expectedResponses = [
        ["/api/test", '["api ok"]'],
        ["/ssr/test", "ssr ok"],
        ["/", "<h1>production</h1>"],
        ["/assets/message.txt", "asset ok"],
        ["/sw.js", "service worker ok"],
        ["/serve-script", "custom serve script"],
      ] as const;
      for (const [route, expectedBody] of expectedResponses) {
        const response = await fetch(baseUrl + route);
        expect(response.status).toBe(200);
        expect(await response.text()).toBe(expectedBody);
      }
      const customResponse = await fetch(baseUrl + "/serve-script");
      expect(customResponse.headers.get("x-custom")).toBe("preserved");
    } catch (error) {
      throw new Error(`Production server output: ${stderr}`, { cause: error });
    }
  });
});
