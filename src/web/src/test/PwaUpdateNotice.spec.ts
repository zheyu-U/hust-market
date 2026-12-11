import { mount } from "@vue/test-utils";
import { nextTick } from "vue";
import { beforeEach, describe, expect, it, vi } from "vitest";
import PwaUpdateNotice from "../components/PwaUpdateNotice.vue";

const pwa = vi.hoisted(() => ({
  needRefresh: undefined as { value: boolean } | undefined,
  updateServiceWorker: vi.fn(),
}));

vi.mock("virtual:pwa-register/vue", async () => {
  const { ref } = await import("vue");
  pwa.needRefresh = ref(false);
  return {
    useRegisterSW: () => ({
      needRefresh: pwa.needRefresh,
      updateServiceWorker: pwa.updateServiceWorker,
    }),
  };
});

describe("PWA 更新提示", () => {
  beforeEach(() => {
    pwa.needRefresh!.value = false;
    pwa.updateServiceWorker.mockReset();
  });

  it("发现新版本后允许暂时关闭提示", async () => {
    const wrapper = mount(PwaUpdateNotice);
    expect(wrapper.find("[aria-label='应用更新']").exists()).toBe(false);

    pwa.needRefresh!.value = true;
    await nextTick();
    expect(wrapper.get("[aria-label='应用更新']").text()).toContain("尚未保存");
    await wrapper.get("button:not(.pwa-update-confirm)").trigger("click");

    expect(wrapper.find("[aria-label='应用更新']").exists()).toBe(false);
    expect(pwa.updateServiceWorker).not.toHaveBeenCalled();
  });

  it("只在用户点击刷新时应用更新", async () => {
    pwa.needRefresh!.value = true;
    const wrapper = mount(PwaUpdateNotice);

    await wrapper.get(".pwa-update-confirm").trigger("click");
    expect(pwa.updateServiceWorker).toHaveBeenCalledTimes(1);
  });
});
