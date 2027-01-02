/**
 * Copyright 2026 Luc BILLAUD
 *
 *  Licensed under the Apache License, Version 2.0 (the "License");
 *  you may not use this file except in compliance with the License.
 *  You may obtain a copy of the License at
 *
 *      http://www.apache.org/licenses/LICENSE-2.0
 *
 *  Unless required by applicable law or agreed to in writing, software
 *  distributed under the License is distributed on an "AS IS" BASIS,
 *  WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 *  See the License for the specific language governing permissions and
 *  limitations under the License.
 **/
import * as path from "node:path";
import { writeFile, readFile, clientDistPath, Path } from "../core/fs";
import { toPublicPath } from "../core/utils";
import {
  generateServiceWorkerCode,
  generateWebManifestCode,
  injectPWACode,
} from "./code_generation";
import type { PWAConfig } from "./types";
import { getPWAIconPublicPath } from "./utils";

/** Creates a build step that generates PWA files for the supplied config. */
export function generateServiceWorker(pwa: PWAConfig) {
  return async ({
    manifest,
    base,
    version,
  }: {
    manifest: Record<string, string>;
    base?: string;
    version?: string;
  }): Promise<{
    serviceWorkerFile: Path;
    webmanifestFile: Path;
  }> => {
    const extraPrecacheUrls = [
      toPublicPath("manifest.webmanifest", base ?? ""),
      ...pwa.icons.map((icon) => getPWAIconPublicPath(icon, base)),
    ];
    const webmanifestFile = Path.fromRelative(
      clientDistPath("manifest.webmanifest"),
    );
    await writeFile(
      webmanifestFile.absolute,
      generateWebManifestCode(pwa, base),
    );
    console.log(`Generated web app manifest at ${webmanifestFile.absolute}`);

    const htmlFiles = new Set(
      Object.values(manifest).filter(
        (file) => path.extname(file).toLowerCase() === ".html",
      ),
    );
    for (const file of htmlFiles) {
      const absolute = path.resolve(file);
      const html = await readFile(absolute);
      await writeFile(absolute, injectPWACode(html, pwa, base));
    }

    const code = generateServiceWorkerCode(manifest, version, extraPrecacheUrls);
    const swPath = Path.fromRelative(clientDistPath("sw.js"));
    await writeFile(swPath.absolute, code);
    console.log(`Generated service worker at ${swPath.absolute}`);

    return { serviceWorkerFile: swPath, webmanifestFile };
  };
}
