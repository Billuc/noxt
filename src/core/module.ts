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

import { pathToFileURL } from "node:url";

export async function importModule(
  modulePath: string,
  intendedExports: string[],
): Promise<Record<string, unknown> | null> {
  let moduleExports: Record<string, unknown>;
  try {
    moduleExports = await import(pathToFileURL(modulePath).href);
  } catch (error) {
    throw new Error(`Failed to import module "${modulePath}".`, {
      cause: error,
    });
  }

  const actualExports = Object.keys(moduleExports);
  const hasIntendedExport = intendedExports.some((key) =>
    actualExports.includes(key),
  );
  if (!hasIntendedExport) {
    console.error(
      `Module "${modulePath}" must export at least one of: ${intendedExports.join(", ")}. ` +
        `Actual exports: ${actualExports.join(", ") || "(none)"}.`,
    );
    return null;
  }

  const unexpectedExports = actualExports.filter(
    (key) => !intendedExports.includes(key),
  );
  if (unexpectedExports.length > 0) {
    console.warn(
      `Module "${modulePath}" has unexpected exports (${unexpectedExports.join(", ")}). ` +
        `Intended exports: ${intendedExports.join(", ")}.`,
    );
  }

  return moduleExports;
}
