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

/** An icon entry for the web app manifest. */
export interface PWAIcon {
  /** Path to the icon file, relative to `src/assets` or an absolute path. */
  src: string;
  /** Icon sizes, e.g. "192x192", "512x512", or "any" for scalable icons. */
  sizes: string;
  /** MIME type, e.g. "image/png", "image/svg+xml". Inferred from extension when omitted. */
  type?: string;
  /** Purpose, e.g. "any", "maskable", or "any maskable". */
  purpose?: string;
}

/** Configuration for the generated web app manifest and PWA setup. */
export interface PWAConfig {
  /** Full name of the application, e.g. "My Awesome App". */
  name: string;
  /** Short name for the home screen, e.g. "MyApp". */
  shortName: string;
  /** Application description. */
  description?: string;
  /** Icons used for install prompts and the home screen. */
  icons: PWAIcon[];
  /** Theme color for the browser UI, e.g. "#ffffff". */
  themeColor?: string;
  /** Background color of the splash screen, e.g. "#ffffff". */
  backgroundColor?: string;
  /** Display mode: "fullscreen", "standalone", "minimal-ui", or "browser". */
  display?: "fullscreen" | "standalone" | "minimal-ui" | "browser";
  /** Start URL when launching from the home screen. Defaults to the base path. */
  startUrl?: string;
  /** URL scope for the service worker. Defaults to the base path. */
  scope?: string;
}
