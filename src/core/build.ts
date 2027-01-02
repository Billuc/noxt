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
  ASSETS_DIR,
  CACHE_DIR,
  DIST_CLIENT_DIR,
  ISLANDS_CACHE_DIR,
  writeFile,
  ROUTES_CACHE_FILE,
  ROUTES_SERVER_FILE,
  PAGES_CACHE_FILE,
  PAGES_DIR,
} from "./fs";
import { generateLinkUtilsCode } from "./code_generation";
import { getRouteName, routeToHtmlPath, toPublicPath } from "./utils";
import { buildUrlWithQuery } from "./url";
import { Path } from "./fs";
import type { IslandEntry } from "../islands";
import type { PageFunction, QueryParams, RouteData } from "./types";
import type { AssetEntry } from "../assets";

interface RouteManifests {
  development: Record<string, string>;
  production: Record<string, string>;
}

interface RouteMapFiles {
  devRouteMapFile: Path;
  productionRouteMapFile: Path;
}

interface RouteMapOptions {
  pages?: RouteData[];
  islands?: IslandEntry[];
  assets?: AssetEntry[];
  serviceWorkerFile?: Path;
  webmanifestFile?: Path;
  base?: string;
}

function addRouteManifestEntry(
  manifests: RouteManifests,
  routePath: string,
  base: string | undefined,
  developmentFile: string,
  productionFile: string,
) {
  const publicPath = toPublicPath(routePath, base ?? "");
  manifests.development[publicPath] = developmentFile;
  manifests.production[publicPath] = productionFile;
}

function addClientFileManifestEntry(
  manifests: RouteManifests,
  file: Path,
  base: string | undefined,
) {
  const clientPath = file.relativeTo(DIST_CLIENT_DIR);
  addRouteManifestEntry(
    manifests,
    clientPath,
    base,
    file.relativeToCwd(),
    clientPath,
  );
}

async function writeRouteManifests(
  manifests: RouteManifests,
): Promise<RouteMapFiles> {
  const routesFile = path.resolve(ROUTES_CACHE_FILE);
  const productionRoutesFile = path.resolve(ROUTES_SERVER_FILE);
  await Promise.all([
    writeFile(routesFile, JSON.stringify(manifests.development)),
    writeFile(productionRoutesFile, JSON.stringify(manifests.production)),
  ]);
  console.log("Generated route map at .cache/routes.json");
  console.log(`Generated production route map at ${ROUTES_SERVER_FILE}`);

  return {
    devRouteMapFile: Path.fromAbsolute(routesFile),
    productionRouteMapFile: Path.fromAbsolute(productionRoutesFile),
  };
}

export async function generateRouteMap({
  pages,
  islands,
  assets,
  serviceWorkerFile,
  webmanifestFile,
  base,
}: RouteMapOptions): Promise<RouteMapFiles> {
  const manifests: RouteManifests = { development: {}, production: {} };

  for (const route of pages ?? []) {
    addRouteManifestEntry(
      manifests,
      route.url,
      base,
      route.file.relativeToCwd(),
      routeToHtmlPath(route.url),
    );
  }

  for (const asset of assets ?? []) {
    addRouteManifestEntry(
      manifests,
      asset.url,
      base,
      asset.file.relativeToCwd(),
      path.join("assets", asset.file.relativeTo(ASSETS_DIR)),
    );
  }

  for (const island of islands ?? []) {
    for (const file of island.files) {
      addRouteManifestEntry(
        manifests,
        file.relativeTo(CACHE_DIR),
        base,
        file.relativeToCwd(),
        path.join("_islands", file.relativeTo(ISLANDS_CACHE_DIR)),
      );
    }
  }

  if (serviceWorkerFile) {
    addClientFileManifestEntry(manifests, serviceWorkerFile, base);
  }

  if (webmanifestFile) {
    addClientFileManifestEntry(manifests, webmanifestFile, base);
  }

  return writeRouteManifests(manifests);
}

export async function generateRouteUtils({
  pageFiles,
  base,
}: {
  pageFiles: Path[];
  base?: string;
}): Promise<{ page: PageFunction<any> }> {
  const routeNames = pageFiles.map((file) =>
    getRouteName(file.relativeTo(PAGES_DIR)),
  );
  const linkCode = generateLinkUtilsCode(routeNames);

  const utilsFile = path.resolve(PAGES_CACHE_FILE);
  await writeFile(utilsFile, linkCode);
  console.log("Generated utils at .cache/pages.ts");

  const page = preparePageFunction(routeNames, base);
  return { page };
}

function preparePageFunction(
  pageNames: string[],
  base?: string,
): PageFunction<any> {
  function page<PageId extends string>(
    pageId: PageId,
    query?: QueryParams,
  ): string {
    if (!pageNames.includes(pageId)) {
      throw new Error(`Unknown page with URL '${pageId}'`);
    }

    return buildUrlWithQuery((base ?? "") + pageId, query);
  }

  return page;
}
