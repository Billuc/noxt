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
import { generateRouteMap, generateRouteUtils } from "./src/core/build";
import { bundleProductionServer } from "./src/core/production_build";
import {
  BuildPipeline,
  type PageFunction,
  type RouteDefinition,
  type RouteHandlers,
  type ServerImplementation,
} from "./src/core/types";
import { UtilsContext, UtilsContextData } from "./src/core/context";
import { NoxtDevServer, NoxtProdServer } from "./src/core/server";

import { discoverAPIs, generateAPIFile } from "./src/api";
import type { APIEndpoint, ApiFunction } from "./src/api";
import {
  discoverAssets,
  generateAssetUtils,
  type AssetEntry,
  type AssetFunction,
} from "./src/assets";
import type {
  SearchParamSchema,
  InferDefinitions,
} from "./src/core/superstruct";
import {
  Island,
  discoverIslands,
  prerenderIslands,
  type IslandEntry,
} from "./src/islands";
import {
  discoverMarkdownPages,
  prerenderMarkdownPages,
  type MarkdownPage,
} from "./src/markdown";
import {
  discoverPreactPages,
  prerenderPreactPages,
  type PreactPage,
} from "./src/preact";
import { generateServiceWorker } from "./src/pwa";
import type { PWAConfig, PWAIcon } from "./src/pwa";
import { SSRRoute, discoverSSRRoutes, generateSSRFile } from "./src/ssr";
import type { SSRFunction, SSRUrlFunction } from "./src/ssr";
import { generateStaticPages } from "./src/static";

export {
  discoverAPIs,
  generateAPIFile,
  discoverAssets,
  generateAssetUtils,
  discoverIslands,
  prerenderIslands,
  Island,
  UtilsContext,
  UtilsContextData,
  discoverMarkdownPages,
  prerenderMarkdownPages,
  discoverPreactPages,
  prerenderPreactPages,
  generateRouteMap,
  generateRouteUtils,
  bundleProductionServer,
  generateServiceWorker,
  SSRRoute,
  discoverSSRRoutes,
  generateSSRFile,
  generateStaticPages,
  BuildPipeline,
  NoxtDevServer,
  NoxtProdServer,
};
export type {
  APIEndpoint,
  ApiFunction,
  SearchParamSchema,
  InferDefinitions,
  AssetEntry,
  AssetFunction,
  IslandEntry,
  MarkdownPage,
  PageFunction,
  PreactPage,
  PWAConfig,
  PWAIcon,
  RouteDefinition,
  RouteHandlers,
  SSRFunction,
  SSRUrlFunction,
  ServerImplementation,
};
