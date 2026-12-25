/**
 * Unit tests for src/runtime/pwa.ts
 */
import { registerServiceWorker } from "../../../src/runtime/pwa";
import { describe, it, expect } from "../../test-utils.ts";

describe("registerServiceWorker", () => {
  it("should return undefined when navigator is not available (SSR)", async () => {
    const result = await registerServiceWorker();
    expect(result).toBeUndefined();
  });

  it("should return undefined when base is provided but navigator is unavailable", async () => {
    const result = await registerServiceWorker("/my-app");
    expect(result).toBeUndefined();
  });
});
