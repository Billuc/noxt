import { afterEach, beforeEach, describe, expect, it } from "../../test-utils.ts";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { generateServiceWorker } from "../../../src/pwa/build";
import { generateStaticPages } from "../../../src/static/build";
import { Path } from "../../../src/core/fs";

const TEST_DIR = path.join(import.meta.dirname, "test-pwa-project");
const originalCwd = process.cwd();

async function setupTestProject() {
  await mkdir(path.join(TEST_DIR, "src", "assets"), { recursive: true });
  await mkdir(path.join(TEST_DIR, "src", "pages"), { recursive: true });
  await writeFile(
    path.join(TEST_DIR, "src", "assets", "icon.svg"),
    "<svg></svg>",
  );
  await writeFile(
    path.join(TEST_DIR, "src", "pages", "index.html"),
    "<!DOCTYPE html><html><head><title>Home</title></head><body><h1>Home</h1></body></html>",
  );
  await writeFile(
    path.join(TEST_DIR, "src", "pages", "about.html"),
    "<!DOCTYPE html><html><head><title>About</title></head><body><h1>About</h1></body></html>",
  );
}

describe("generateServiceWorker", () => {
  beforeEach(async () => {
    process.chdir(originalCwd);
    await rm(TEST_DIR, { recursive: true, force: true });
    await setupTestProject();
    process.chdir(TEST_DIR);
  });

  afterEach(async () => {
    process.chdir(originalCwd);
    await rm(TEST_DIR, { recursive: true, force: true });
  });

  it("generates the manifest and injects PWA code into every page", async () => {
    const { manifest } = await generateStaticPages({
      pages: [
        {
          url: "/",
          file: Path.fromAbsolute(
            path.join(TEST_DIR, "src", "pages", "index.html"),
          ),
        },
        {
          url: "/about",
          file: Path.fromAbsolute(
            path.join(TEST_DIR, "src", "pages", "about.html"),
          ),
        },
      ],
      islands: [],
      assets: [
        {
          url: "/assets/icon.svg",
          file: Path.fromAbsolute(
            path.join(TEST_DIR, "src", "assets", "icon.svg"),
          ),
        },
      ],
      base: "/docs",
    });

    const result = await generateServiceWorker({
      name: "Test App",
      shortName: "Test",
      icons: [{ src: "icon.svg", sizes: "any" }],
      themeColor: "#ffffff",
    })({ manifest, base: "/docs", version: "v1" });

    const webManifest = JSON.parse(
      (
        await readFile(
          path.join(TEST_DIR, "dist", "client", "manifest.webmanifest"),
        )
      ).toString(),
    );
    expect(webManifest.icons[0].src).toBe("/docs/assets/icon.svg");
    expect(webManifest.icons[0].type).toBe("image/svg+xml");
    expect(
      (
        await readFile(
          path.join(TEST_DIR, "dist", "client", "assets", "icon.svg"),
        )
      ).toString(),
    ).toBe("<svg></svg>");

    const home = (
      await readFile(path.join(TEST_DIR, "dist", "client", "index.html"))
    ).toString();
    const about = (
      await readFile(
        path.join(TEST_DIR, "dist", "client", "about", "index.html"),
      )
    ).toString();
    for (const html of [home, about]) {
      expect(html).toContain(
        '<link rel="manifest" href="/docs/manifest.webmanifest">',
      );
      expect(html).toContain(
        'navigator.serviceWorker.register("/docs/sw.js")',
      );
    }

    const serviceWorker = (
      await readFile(path.join(TEST_DIR, "dist", "client", "sw.js"))
    ).toString();
    expect(serviceWorker).toContain('"/docs/manifest.webmanifest"');
    expect(serviceWorker).toContain('"/docs/assets/icon.svg"');
    expect(serviceWorker).toContain('const CACHE_NAME = "noxt-v1";');
    expect(result.webmanifestFile.absolute).toBe(
      path.join(TEST_DIR, "dist", "client", "manifest.webmanifest"),
    );
  });
});
