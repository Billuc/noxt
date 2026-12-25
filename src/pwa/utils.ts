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
import { toPublicPath } from "../core/utils";
import type { PWAIcon } from "./types";

/** Returns the output file name used for a PWA icon. */
export function getPWAIconFileName(icon: PWAIcon): string {
  return path.basename(icon.src);
}

/** Returns the public URL of a copied PWA icon. */
export function getPWAIconPublicPath(icon: PWAIcon, base: string = ""): string {
  return toPublicPath(path.posix.join("assets", getPWAIconFileName(icon)), base);
}
