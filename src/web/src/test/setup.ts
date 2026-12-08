import { enableAutoUnmount } from "@vue/test-utils";
import { afterEach, beforeEach, vi } from "vitest";
import { resetDemoApi } from "../api/demo";

beforeEach(resetDemoApi);

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

enableAutoUnmount(afterEach);
