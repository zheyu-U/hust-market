import { enableAutoUnmount } from "@vue/test-utils";
import { afterEach, beforeEach, vi } from "vitest";
import { resetDemoApi } from "../api/demo";

vi.mock("virtual:pwa-register/vue", async () => {
  const { ref } = await import("vue");
  return {
    useRegisterSW: () => ({
      needRefresh: ref(false),
      offlineReady: ref(false),
      updateServiceWorker: vi.fn(),
    }),
  };
});

beforeEach(() => {
  resetDemoApi();
  vi.stubGlobal("scrollTo", vi.fn());
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

enableAutoUnmount(afterEach);
