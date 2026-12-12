import { flushPromises, mount } from "@vue/test-utils";
import { createMemoryHistory, createRouter } from "vue-router";
import { describe, expect, it, vi } from "vitest";
import App from "../App.vue";
import PublishSuccessAnimation from "../components/PublishSuccessAnimation.vue";
import { api, ApiError } from "../api";
import type { DraftResult } from "../api";
import { routes } from "../router/routes";

async function renderAt(path: string) {
  const router = createRouter({ history: createMemoryHistory(), routes });
  await router.push(path);
  await router.isReady();
  const wrapper = mount(App, { global: { plugins: [router] } });
  await flushPromises();
  return { wrapper, router };
}

async function skipPublishAndOpenDetail(
  context: Awaited<ReturnType<typeof renderAt>>,
  id = "demo-listing-1",
) {
  const { wrapper, router } = context;
  expect(wrapper.get("[data-testid='publish-success-animation']").isVisible()).toBe(true);
  await wrapper.get("[data-testid='skip-publish-animation']").trigger("click");
  await flushPromises();

  expect(router.currentRoute.value.name).toBe("my-listings");
  expect(router.currentRoute.value.query.published).toBe(id);
  expect(wrapper.get("[data-testid='publish-saved-notice']").text()).toContain("已存入我的发布");

  await router.push({ name: "listing-detail", params: { id } });
  await flushPromises();
}

describe("第二阶段：发布、编辑和结束帖子", () => {
  it("整理草稿时展示可访问的加载状态", async () => {
    const draft: DraftResult = {
      kind: "sell",
      title: "测试物品",
      description: "九成新",
      area: "韵苑",
      price: { mode: "unspecified", amountFen: null },
    };
    let finishDraft: (() => void) | undefined;
    vi.spyOn(api, "generateDraft").mockImplementation(() => new Promise((resolve) => {
      finishDraft = () => resolve(draft);
    }));
    const { wrapper } = await renderAt("/publish");

    await wrapper.get("[data-testid='source-input']").setValue("出测试物品");
    const button = wrapper.get("[data-testid='generate-draft']");
    await button.trigger("click");

    expect(button.classes()).toContain("is-working");
    expect(button.attributes("aria-busy")).toBe("true");
    finishDraft!();
    await flushPromises();

    expect(button.attributes("aria-busy")).toBe("false");
    expect(wrapper.find(".form-details-section").exists()).toBe(true);
  });

  it("从页面走通 AI 草稿、发布、改价、标记已出和旧链接保留", async () => {
    const { wrapper, router } = await renderAt("/publish");

    await wrapper.get("[data-testid='source-input']").setValue("出置物架，80r，九成新");
    await wrapper.get("[data-testid='generate-draft']").trigger("click");
    await flushPromises();

    expect((wrapper.get("[data-testid='title-input']").element as HTMLInputElement).value).toBe("置物架");
    expect((wrapper.get("[data-testid='amount-input']").element as HTMLInputElement).value).toBe("80");
    await wrapper.get("[data-testid='area-input']").setValue("韵苑");
    await wrapper.get("[data-testid='qq-input']").setValue("12345678");
    await wrapper.get("form").trigger("submit");
    await flushPromises();
    await skipPublishAndOpenDetail({ wrapper, router });

    expect(router.currentRoute.value.name).toBe("listing-detail");
    expect(router.currentRoute.value.params.id).toBe("demo-listing-1");
    expect(wrapper.get("[data-testid='detail-title']").text()).toBe("置物架");
    expect(wrapper.text()).toContain("¥80");

    await wrapper.get(".owner-edit-link").trigger("click");
    await flushPromises();
    await wrapper.get("[data-testid='amount-input']").setValue("90");
    await wrapper.get("form").trigger("submit");
    await flushPromises();
    expect(wrapper.text()).toContain("¥90");

    await router.push("/market?kind=sell&q=置物架");
    await flushPromises();
    expect(wrapper.get("[data-testid='listing-link']").text()).toContain("置物架");

    await router.push("/me/listings");
    await flushPromises();
    const row = wrapper.findAll("[data-testid='my-listing-row']").find((item) => item.text().includes("置物架"))!;
    const oldLink = row.get<HTMLAnchorElement>(".my-listing-main a").element.pathname;
    expect(oldLink).toBe("/listings/demo-listing-1");
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(true);
    const update = vi.spyOn(api, "updateListing");
    await row.get("[data-testid='close-listing']").trigger("click");
    await flushPromises();

    expect(confirm).toHaveBeenCalledWith(expect.stringContaining("置物架」标记为已出"));
    expect(update).toHaveBeenCalledExactlyOnceWith("demo-listing-1", { status: "closed" });
    expect(row.get(".my-listing-status").text()).toBe("已出");
    expect(row.find("[data-testid='close-listing']").exists()).toBe(false);

    await router.push(oldLink);
    await flushPromises();
    expect(wrapper.text()).toContain("已出");
    expect(wrapper.find(".owner-edit-link").exists()).toBe(false);
    await router.push("/market?kind=sell&q=置物架");
    await flushPromises();
    expect(wrapper.find("[data-testid='listing-link']").exists()).toBe(false);
  });

  it("结束帖子需要确认，提交期间防重，失败后可以重试", async () => {
    vi.spyOn(window, "confirm").mockReturnValueOnce(false).mockReturnValue(true);
    let rejectClose: ((reason: ApiError) => void) | undefined;
    const update = vi.spyOn(api, "updateListing").mockImplementationOnce(() => new Promise((_resolve, reject) => {
      rejectClose = reject;
    }));
    const { wrapper } = await renderAt("/me/listings");
    const row = wrapper.get("[data-testid='my-listing-row']");
    const button = row.get<HTMLButtonElement>("[data-testid='close-listing']");

    await button.trigger("click");
    expect(update).not.toHaveBeenCalled();
    await button.trigger("click");
    expect(button.element.disabled).toBe(true);
    expect(button.attributes("aria-busy")).toBe("true");
    await button.trigger("click");
    expect(update).toHaveBeenCalledTimes(1);

    rejectClose!(new ApiError(0, "NETWORK_ERROR", "连接失败，请重试。"));
    await flushPromises();
    expect(row.get("[role='alert']").text()).toBe("连接失败，请重试。");
    expect(row.get(".my-listing-status").text()).toBe("在售");
    expect(button.element.disabled).toBe(false);

    await button.trigger("click");
    await flushPromises();
    expect(update).toHaveBeenCalledTimes(2);
    expect(row.find("[role='alert']").exists()).toBe(false);
    expect(row.get(".my-listing-status").text()).toBe("已出");
  });

  it("手动设置分类、所在地、价格与三种选填联系方式", async () => {
    const { wrapper, router } = await renderAt("/publish");

    expect(wrapper.find(".form-details-section").exists()).toBe(true);
    expect(wrapper.find("[data-testid='manual-draft']").exists()).toBe(false);
    expect(wrapper.find("[data-testid='price-mode']").exists()).toBe(true);
    expect(wrapper.find("[data-testid='wechat-input']").exists()).toBe(true);
    expect(wrapper.find("[data-testid='phone-input']").exists()).toBe(true);

    await wrapper.get("[data-testid='source-input']").setValue("出机械键盘");
    await wrapper.get("[data-testid='title-input']").setValue("机械键盘 87 键");
    await wrapper.get("[data-testid='category-input']").setValue("digital");
    await wrapper.get("[data-testid='area-input']").setValue("沁苑");
    await wrapper.get("[data-testid='price-mode']").setValue("amount");
    await wrapper.get("[data-testid='amount-input']").setValue("129.9");
    await wrapper.get("[data-testid='qq-input']").setValue("12345678");
    await wrapper.get("[data-testid='wechat-input']").setValue("123_abc");
    await wrapper.get("[data-testid='phone-input']").setValue("13800138000");
    await wrapper.get("form").trigger("submit");
    await flushPromises();

    const generatedCard = wrapper.get(".publish-generated-card");
    expect(generatedCard.text()).toContain("机械键盘 87 键");
    expect(generatedCard.text()).toContain("数码设备");
    expect(generatedCard.text()).toContain("沁苑");
    expect(generatedCard.text()).toContain("¥129.90");
    await skipPublishAndOpenDetail({ wrapper, router });

    expect(router.currentRoute.value.name).toBe("listing-detail");
    expect(wrapper.get("[data-testid='detail-category']").text()).toBe("数码设备");
    expect(wrapper.get("[data-testid='detail-qq']").text()).toBe("12345678");
    expect(wrapper.get("[data-testid='detail-wechat']").text()).toBe("123_abc");
    expect(wrapper.get("[data-testid='detail-phone']").text()).toBe("13800138000");
    expect(wrapper.text()).toContain("沁苑");
    expect(wrapper.text()).toContain("¥129.90");

    const saved = await api.getListing("demo-listing-1");
    expect(saved.category).toBe("digital");
    expect(saved.wechat).toBe("123_abc");
    expect(saved.phone).toBe("13800138000");
    const filtered = await api.listListings({ kind: "sell", category: "digital", q: "机械键盘" });
    expect(filtered.items.some((item) => item.id === saved.id)).toBe(true);

    await wrapper.get(".owner-edit-link").trigger("click");
    await flushPromises();
    expect((wrapper.get("[data-testid='category-input']").element as HTMLSelectElement).value).toBe("digital");
    expect((wrapper.get("[data-testid='wechat-input']").element as HTMLInputElement).value).toBe("123_abc");
    expect((wrapper.get("[data-testid='phone-input']").element as HTMLInputElement).value).toBe("13800138000");

    await wrapper.get("[data-testid='wechat-input']").setValue("校园微信.2");
    await wrapper.get("[data-testid='phone-input']").setValue("");
    await wrapper.get("form").trigger("submit");
    await flushPromises();
    expect(wrapper.get("[data-testid='detail-wechat']").text()).toBe("校园微信.2");
    expect(wrapper.find("[data-testid='detail-phone']").exists()).toBe(false);
  });

  it("资料卡飞向真实我的导航，并且只创建一次帖子", async () => {
    vi.stubGlobal("requestAnimationFrame", vi.fn().mockReturnValue(1));
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
    const createListing = vi.spyOn(api, "createListing");
    const { wrapper, router } = await renderAt("/publish");

    await wrapper.get("[data-testid='title-input']").setValue("飞行测试物品");
    await wrapper.get("[data-testid='area-input']").setValue("韵苑");
    await wrapper.get("[data-testid='qq-input']").setValue("12345678");
    await wrapper.get("form").trigger("submit");
    await flushPromises();

    expect(createListing).toHaveBeenCalledTimes(1);
    const animation = wrapper.getComponent(PublishSuccessAnimation);
    const exposed = animation.vm as unknown as { renderFrame: (time: number) => void };
    exposed.renderFrame(4.2);
    await flushPromises();
    expect(wrapper.get(".publish-generated-card").attributes("style")).toContain("scale(");

    exposed.renderFrame(6);
    await flushPromises();
    expect(wrapper.get("#my-desktop-nav-target").classes()).toContain("publish-success-target");
    expect(wrapper.get("#my-desktop-nav-target .my-publish-count").text()).toBe("1");
    expect(wrapper.get(".publish-generated-card").attributes("style")).toContain("opacity: 0");
    expect(wrapper.get("[data-testid='saved-to-my-listings']").attributes("style")).toContain("opacity: 1");

    await wrapper.get("[data-testid='skip-publish-animation']").trigger("click");
    await flushPromises();
    expect(router.currentRoute.value.name).toBe("my-listings");
    expect(createListing).toHaveBeenCalledTimes(1);
  });

  it("减少动态效果时不播放闪光，并自动进入我的发布", async () => {
    vi.stubGlobal("matchMedia", vi.fn().mockImplementation((query: string) => ({
      matches: query === "(prefers-reduced-motion: reduce)",
    })));
    const { wrapper, router } = await renderAt("/publish");

    await wrapper.get("[data-testid='title-input']").setValue("减少动态效果测试");
    await wrapper.get("[data-testid='qq-input']").setValue("12345678");
    await wrapper.get("form").trigger("submit");
    await flushPromises();

    expect(wrapper.get(".publish-generated-card").attributes("style")).toContain("opacity: 0");
    expect(wrapper.get("[data-testid='saved-to-my-listings']").attributes("style")).toContain("opacity: 1");
    expect(wrapper.get(".success-flash").attributes("style")).toContain("opacity: 0");
    expect(router.currentRoute.value.name).toBe("publish");

    await new Promise((resolve) => setTimeout(resolve, 1000));
    await flushPromises();
    expect(router.currentRoute.value.name).toBe("my-listings");
    expect(wrapper.get("[data-testid='publish-saved-notice']").text()).toContain("已存入我的发布");
  });

  it("刷新后保留的 published 参数不会单独显示发布成功", async () => {
    const { wrapper } = await renderAt("/me/listings?published=demo-listing-1");

    expect(wrapper.find("[data-testid='publish-saved-notice']").exists()).toBe(false);
    expect(wrapper.text()).toContain("华为充电宝 100W 12000mAh");
    expect(wrapper.find(".my-listing-row.is-just-published").exists()).toBe(false);
  });

  it("联系方式全部留空时阻止发布并提示", async () => {
    const { wrapper, router } = await renderAt("/publish?q=出闲置台灯");

    await wrapper.get("[data-testid='title-input']").setValue("闲置台灯");
    await wrapper.get("[data-testid='category-input']").setValue("life");
    await wrapper.get("form").trigger("submit");
    await flushPromises();

    expect(router.currentRoute.value.name).toBe("publish");
    expect(wrapper.text()).toContain("请至少填写一种联系方式。");
  });

  it("我的发布提供标记已出入口，也可点击物品图片进入编辑", async () => {
    const { wrapper, router } = await renderAt("/me/listings");
    const row = wrapper.get("[data-testid='my-listing-row']");

    expect(wrapper.find(".management-summary").exists()).toBe(false);
    expect(wrapper.text()).not.toContain("发布新帖子");
    expect(row.text()).toContain("在售");
    expect(row.text()).not.toContain("编辑帖子");
    expect(row.text()).not.toContain("查看详情");
    expect(row.get("[data-testid='close-listing']").text()).toBe("标记已出");

    await row.get("[data-testid='edit-listing-image']").trigger("click");
    await flushPromises();

    expect(router.currentRoute.value.name).toBe("listing-edit");
    expect(router.currentRoute.value.params.id).toBe("demo-powerbank");
    const editCard = wrapper.get(".publish-page > .publish-card");
    expect(editCard.get(".publish-heading h1").text()).toBe("修改帖子信息。");
    expect(editCard.find(".publish-heading p").exists()).toBe(false);
    expect(editCard.find(".listing-form").exists()).toBe(true);
  });

  it("模型不可用时保留原文并允许手动发布求购", async () => {
    vi.spyOn(api, "generateDraft").mockRejectedValue(
      new ApiError(503, "MODEL_UNAVAILABLE", "暂时无法生成草稿，可以手动填写"),
    );
    const { wrapper, router } = await renderAt("/publish?kind=want&q=操作系统教材");

    await wrapper.get("[data-testid='generate-draft']").trigger("click");
    await flushPromises();

    expect(wrapper.text()).toContain("原文和图片已保留");
    expect((wrapper.get("[data-testid='source-input']").element as HTMLTextAreaElement).value).toBe("操作系统教材");
    await wrapper.get("[data-testid='title-input']").setValue("操作系统教材");
    await wrapper.get("[data-testid='description-input']").setValue("希望成色较新");
    await wrapper.get("[data-testid='area-input']").setValue("韵苑");
    await wrapper.get("[data-testid='qq-input']").setValue("87654321");
    await wrapper.get("form").trigger("submit");
    await flushPromises();
    await skipPublishAndOpenDetail({ wrapper, router });

    expect(router.currentRoute.value.name).toBe("listing-detail");
    expect(wrapper.text()).toContain("求购");
    expect(wrapper.text()).toContain("复制买家 QQ");
    expect(wrapper.text()).toContain("操作系统教材");

    await router.push("/me/listings");
    await flushPromises();
    const row = wrapper.findAll("[data-testid='my-listing-row']").find((item) => item.text().includes("操作系统教材"))!;
    const button = row.get("[data-testid='close-listing']");
    expect(button.text()).toBe("标记已收到");

    vi.spyOn(window, "confirm").mockReturnValue(true);
    await button.trigger("click");
    await flushPromises();
    expect(row.get(".my-listing-status").text()).toBe("已收到");
  });

  it("只有图片时也能进入手动表单并发布", async () => {
    const { wrapper, router } = await renderAt("/publish");
    const input = wrapper.get("[data-testid='image-input']");
    const file = new File(["cover"], "textbook.png", { type: "image/png" });
    Object.defineProperty(input.element, "files", { configurable: true, value: [file] });

    await input.trigger("change");
    await flushPromises();
    expect(wrapper.findAll(".image-preview-list li")).toHaveLength(1);

    await wrapper.get("[data-testid='title-input']").setValue("封面识别的教材");
    await wrapper.get("[data-testid='qq-input']").setValue("12345678");
    await wrapper.get("form").trigger("submit");
    await flushPromises();

    expect(wrapper.find(".generated-photo img").exists()).toBe(true);
    await skipPublishAndOpenDetail({ wrapper, router });

    expect(router.currentRoute.value.name).toBe("listing-detail");
    expect(wrapper.find(".detail-gallery img").exists()).toBe(true);
    expect(wrapper.text()).toContain("封面识别的教材");
  });

  it("发布结果不明时先引导查看我的发布", async () => {
    vi.spyOn(api, "createListing").mockRejectedValue(
      new ApiError(0, "NETWORK_ERROR", "无法连接服务，请检查网络后重试。"),
    );
    const { wrapper } = await renderAt("/publish?q=网络测试物品");

    await wrapper.get("[data-testid='title-input']").setValue("网络测试物品");
    await wrapper.get("[data-testid='qq-input']").setValue("12345678");
    await wrapper.get("form").trigger("submit");
    await flushPromises();

    expect(wrapper.text()).toContain("提交结果尚未确认");
    const reviewLink = wrapper.findAll("a").find((link) => link.text().includes("先查看我的发布"));
    expect(reviewLink).toBeDefined();
    await reviewLink!.trigger("click");
    await flushPromises();
    expect(wrapper.text()).toContain("我的发布");
    expect(wrapper.text()).not.toContain("你的发布，一目了然");
  });

  it("搜索无结果时不显示附加说明与操作按钮", async () => {
    const { wrapper } = await renderAt("/market?q=不存在的物品");
    const emptyState = wrapper.get(".state-panel");

    expect(emptyState.text()).toBe("○这里还没有相关帖子");
    expect(emptyState.find("p").exists()).toBe(false);
    expect(emptyState.find(".state-actions").exists()).toBe(false);
    expect(emptyState.text()).not.toContain("清除分类");
    expect(emptyState.text()).not.toContain("发布求购");
    expect(emptyState.text()).not.toContain("重置筛选");
  });
});
