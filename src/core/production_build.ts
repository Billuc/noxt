import path from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";
import { Path, serverDistPath } from "./fs";

const fileUrlResolver: esbuild.Plugin = {
  name: "noxt-file-url-resolver",
  setup(build) {
    build.onResolve({ filter: /^file:\/\// }, (args) => ({
      path: fileURLToPath(args.path),
    }));
  },
};

/**
 * Bundles a serve script and its static imports into dist/server/index.js.
 *
 * @param options - Production bundling options.
 * @param options.serveScript - Path to the serve script from the project root.
 * @returns The generated server bundle path.
 */
export async function bundleProductionServer({
  serveScript,
}: {
  serveScript: string;
}): Promise<{ serverFile: Path }> {
  const serverFile = Path.fromRelative(serverDistPath("index.js"));
  await esbuild.build({
    absWorkingDir: process.cwd(),
    entryPoints: [path.resolve(serveScript)],
    outfile: serverFile.absolute,
    bundle: true,
    platform: "node",
    format: "esm",
    plugins: [fileUrlResolver],
    logLevel: "info",
  });
  console.log(`Generated production server at ${serverFile.absolute}`);
  return { serverFile };
}
