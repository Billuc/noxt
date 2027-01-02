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

/**
 * E2E: PWA — Service Worker
 *
 * Feature (src/pwa/*):
 *   `generateServiceWorker(pwa)({ manifest, base })` (src/pwa/build.ts) writes
 *   `dist/client/manifest.webmanifest`, injects manifest metadata and
 *   registration into generated HTML pages, and writes `dist/client/sw.js` via
 *   `writeFile(clientDistPath("sw.js"))`. The service worker code filters `sw.js`
 *   from `PRECACHE_URLS`, deduplicates URLs, and emits install/activate/fetch
 *   handlers with cache-first network fallback. The `manifest` is the
 *   `Record<string, string>` produced by `generateStaticPages` (src/static/build.ts)
 *   mapping `toPublicPath(url, base)` → output file path.
 *
 * What should be tested:
 *   - `generateServiceWorker` writes the manifest and `dist/client/sw.js`, and
 *     returns their paths. Icons are copied by `generateStaticPages` as assets.
 *   - Every generated HTML page contains the manifest link and service-worker
 *     registration with the configured base path.
 *   - `generateServiceWorkerCode` excludes `sw.js`, deduplicates precache URLs,
 *     and emits install/activate/fetch handlers with the correct cache name.
 *   - Manifest keys with `base` prefix (via `toPublicPath`) are preserved in
 *     `PRECACHE_URLS`, alongside the manifest and copied icons.
 *   - Serving `GET /sw.js` returns JS content type and matches the generated
 *     `dist/client/sw.js` bytes.
 *   - Rebuilding with changed manifest changes `dist/client/sw.js` content.
 */

