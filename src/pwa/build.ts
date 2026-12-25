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
import {
  writeFile,
  readFile,
  copyFile,
  distPath,
  Path,
  ASSETS_DIR,
} from "../core/fs";
import { toPublicPath } from "../core/utils";
import {
  generateServiceWorkerCode,
  generateWebManifestCode,
  injectPWACode,
} from "./code_generation";
import type { PWAConfig } from "./types";
import { getPWAIconFileName, getPWAIconPublicPath } from "./utils";

export async function generateServiceWorker({
  manifest,
  pwa,
  base,
  version,
}: {
  manifest: Record<string, string>;
  pwa: PWAConfig;
  base?: string;
  version?: string;
}): Promise<{
  serviceWorkerFile: Path;
  manifestFile: Path;
  iconFiles: Path[];
}> {
  const extraPrecacheUrls = [toPublicPath("manifest.webmanifest", base ?? "")];
  const manifestFile = Path.fromRelative(distPath("manifest.webmanifest"));
  await writeFile(manifestFile.absolute, generateWebManifestCode(pwa, base));
  console.log(`Generated web app manifest at ${manifestFile.absolute}`);

  const iconFiles: Path[] = [];
  for (const icon of pwa.icons) {
    const iconSrc = path.isAbsolute(icon.src)
      ? icon.src
      : path.join(ASSETS_DIR, icon.src);
    const iconFileName = getPWAIconFileName(icon);
    const iconDest = distPath("assets", iconFileName);
    await copyFile(path.resolve(iconSrc), iconDest);
    const iconPath = Path.fromRelative(iconDest);
    iconFiles.push(iconPath);
    extraPrecacheUrls.push(getPWAIconPublicPath(icon, base));
    console.log(`Copied PWA icon to ${iconDest}`);
  }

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
  const swPath = Path.fromRelative(distPath("sw.js"));
  await writeFile(swPath.absolute, code);
  console.log(`Generated service worker at ${swPath.absolute}`);

  return { serviceWorkerFile: swPath, manifestFile, iconFiles };
}
