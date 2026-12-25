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
 * Registers the noxt-generated service worker.
 *
 * Call this on the client (e.g. inside a `useEffect`) to register the
 * service worker emitted by `generateServiceWorker` during the build.
 * The `base` argument must match the `NOXT_BASE` used at build time so
 * the worker URL resolves correctly on base-path deployments.
 *
 * @param base - Base path prefix used during the build, e.g. "/my-app"
 * @returns A promise that resolves with the registration, or undefined
 *   when service workers are not supported.
 */
export async function registerServiceWorker(
  base?: string,
): Promise<ServiceWorkerRegistration | undefined> {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) {
    return undefined;
  }

  const basePath = base ? `/${base.replace(/^\/+|\/+$/g, "")}` : "";
  const swUrl = `${basePath}/sw.js` || "/sw.js";

  try {
    return await navigator.serviceWorker.register(swUrl);
  } catch (error) {
    console.error("Service worker registration failed:", error);
    return undefined;
  }
}
