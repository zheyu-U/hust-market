import { flushPromises, mount } from "@vue/test-utils";
import { createMemoryHistory, createRouter } from "vue-router";
import { describe, expect, it, vi } from "vitest";
import App from "../App.vue";
import { api, type ListListingsParams } from "../api";
import { demoApi } from "../api/demo";
import { routes } from "../router/routes";

async function createMany(count: number) {
  for (let index = 0; index < count; index += 1) {
    await demoApi.createListing({
      kind: "sell",
      title: `批量物品${index}`,
      description: "分页验收数据",
      sourceText: `出批量物品${index}，10r`,
      area: "韵苑",
      price: { mode: "amount", amountFen: 1000 },
      imageIds: [],
      qq: "12345678",
    });
  }
}

async function renderAt(path: string) {
  const router = createRouter({ history: createMemoryHistory(), routes });
  await router.push(path);
  await router.isReady();
  const wrapper = mount(App, { global: { plugins: [router] } });
  await flushPromises();
  return { wrapper, router };
}

describe("第三阶段：前端交付验收", () => {
  it("全部模式分页期间有新帖时，继续读取原列表较早的帖子", async () => {
    const pageSize = 50;
    const sellCount = 55;
    const wantCount = 40;
    const allItems = [
      ...Array.from({ length: sellCount }, (_, index) => ({
        id: `sell-${index}`,
        kind: "sell" as const,
        category: "other" as const,
        title: `在售物品${index}`,
        price: { mode: "amount" as const, amountFen: 1000 },
        area: "韵苑",
        status: "open" as const,
        coverUrl: null,
        createdAt: new Date(Date.UTC(2026, 11, 9, 0, 0, sellCount - index)).toISOString(),
        updatedAt: new Date(Date.UTC(2026, 11, 9)).toISOString(),
      })),
      ...Array.from({ length: wantCount }, (_, index) => ({
        id: `want-${index}`,
        kind: "want" as const,
        category: "other" as const,
        title: `求购物品${index}`,
        price: { mode: "amount" as const, amountFen: 1000 },
        area: "紫菘",
        status: "open" as const,
        coverUrl: null,
        createdAt: new Date(Date.UTC(2026, 11, 8, 0, 0, wantCount - index)).toISOString(),
        updatedAt: new Date(Date.UTC(2026, 11, 8)).toISOString(),
      })),
    ];
    const expectedIds = allItems.map((item) => item.id);
    const calls: ListListingsParams[] = [];
    vi.spyOn(api, "listListings").mockImplementation(async (params) => {
      const limit = params?.limit ?? 20;
      const offset = params?.offset ?? 0;
      const before = params?.before;
      calls.push({ ...params });
      if (limit > pageSize) throw new Error(`limit ${limit} 超过上限`);

      const items = allItems.filter((item) =>
        (params?.kind === "all" || item.kind === (params?.kind || "sell"))
        && (!before || item.createdAt < before.createdAt));
      return { items: items.slice(offset, offset + limit), total: items.length };
    });
    const { wrapper } = await renderAt("/market");

    expect(wrapper.findAll("[data-testid='listing-link']")).toHaveLength(20);
    allItems.unshift({
      ...allItems[0]!,
      id: "want-just-published",
      kind: "want",
      createdAt: "2026-12-10T00:00:00.000Z",
    });
    await wrapper.get("[data-testid='load-more-market']").trigger("click");
    await flushPromises();
    expect(wrapper.findAll("[data-testid='listing-link']")).toHaveLength(40);
    await wrapper.get("[data-testid='load-more-market']").trigger("click");
    await flushPromises();

    expect(wrapper.findAll("[data-testid='listing-link']")).toHaveLength(60);
    await wrapper.get("[data-testid='load-more-market']").trigger("click");
    await flushPromises();
    expect(wrapper.findAll("[data-testid='listing-link']")).toHaveLength(80);
    await wrapper.get("[data-testid='load-more-market']").trigger("click");
    await flushPromises();
    expect(wrapper.findAll("[data-testid='listing-link']")).toHaveLength(95);
    expect(wrapper.find("[data-testid='load-more-market']").exists()).toBe(false);
    expect(wrapper.findAll(".listing-card").map((card) => card.attributes("data-listing-id"))).toEqual(expectedIds);
    expect(calls.every((call) => call.kind === "all" && (call.offset ?? 0) === 0)).toBe(true);
    expect(calls.map((call) => call.before?.id)).toEqual([undefined, "sell-19", "sell-39", "want-4", "want-24"]);
  });

  it("集市按 20 条加载更多，并在详情返回后恢复结果和位置", async () => {
    await createMany(21);
    const { wrapper, router } = await renderAt("/market?q=批量");
    const back = vi.spyOn(router, "back");

    expect(wrapper.findAll("[data-testid='listing-link']")).toHaveLength(20);
    expect(wrapper.find(".listing-cover .product-artwork").exists()).toBe(true);
    expect(wrapper.find(".listing-cover img").exists()).toBe(false);
    expect(wrapper.text()).toContain("21 条帖子");
    await wrapper.get("[data-testid='load-more-market']").trigger("click");
    await flushPromises();

    expect(wrapper.findAll("[data-testid='listing-link']")).toHaveLength(21);
    expect(wrapper.find("[data-testid='load-more-market']").exists()).toBe(false);

    vi.stubGlobal("scrollY", 640);
    await wrapper.findAll("[data-testid='listing-link']").at(-1)!.trigger("click");
    await flushPromises();
    expect(router.currentRoute.value.name).toBe("listing-detail");
    expect(wrapper.find(".detail-gallery .product-artwork").exists()).toBe(true);
    expect(wrapper.find(".gallery-count").exists()).toBe(false);

    await wrapper.get(".back-link").trigger("click");
    await flushPromises();
    expect(back).not.toHaveBeenCalled();
    expect(router.currentRoute.value.query).toEqual({ q: "批量" });
    expect(wrapper.findAll("[data-testid='listing-link']")).toHaveLength(21);
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 640, behavior: "instant" });
  });

  it("分类筛选与关键词组合后仍按 20 条加载更多", async () => {
    await createMany(21);
    const { wrapper } = await renderAt("/market?category=other&q=批量");

    expect(wrapper.findAll("[data-testid='listing-link']")).toHaveLength(20);
    expect(wrapper.text()).toContain("21 条帖子");
    await wrapper.get("[data-testid='load-more-market']").trigger("click");
    await flushPromises();

    expect(wrapper.findAll("[data-testid='listing-link']")).toHaveLength(21);
  });

  it("我的发布超过 20 条时也能加载完整", async () => {
    await createMany(21);
    const { wrapper } = await renderAt("/me/listings");

    expect(wrapper.findAll("[data-testid='my-listing-row']")).toHaveLength(20);
    expect(wrapper.text()).not.toContain("条记录");
    await wrapper.get("[data-testid='load-more-my']").trigger("click");
    await flushPromises();

    expect(wrapper.findAll("[data-testid='my-listing-row']")).toHaveLength(22);
    expect(wrapper.find("[data-testid='load-more-my']").exists()).toBe(false);
  });

  it("我的发布可以按进行中和已结束筛选", async () => {
    await demoApi.createListing({
      kind: "sell",
      title: "状态筛选物品",
      description: "筛选验收数据",
      sourceText: "出状态筛选物品，10r",
      area: "韵苑",
      price: { mode: "amount", amountFen: 1000 },
      imageIds: [],
      qq: "12345678",
    });
    await demoApi.updateListing("demo-powerbank", { status: "closed" });
    const { wrapper } = await renderAt("/me/listings");

    expect(wrapper.findAll("[data-testid='my-listing-row']")).toHaveLength(2);
    const openFilter = wrapper.findAll("button").find((button) => button.text() === "进行中");
    await openFilter!.trigger("click");
    expect(wrapper.findAll("[data-testid='my-listing-row']")).toHaveLength(1);
    expect(wrapper.text()).toContain("状态筛选物品");

    const closedFilter = wrapper.findAll("button").find((button) => button.text() === "已结束");
    await closedFilter!.trigger("click");
    expect(wrapper.findAll("[data-testid='my-listing-row']")).toHaveLength(1);
    expect(wrapper.get("[data-testid='my-listing-row']").text()).toContain("华为充电宝 100W 12000mAh");
  });

  it("无效路由提供返回集市入口", async () => {
    const { wrapper, router } = await renderAt("/not/a/real/page");
    expect(wrapper.text()).toContain("这条链接不在集市里");

    await wrapper.findAll("a").find((link) => link.text() === "返回集市首页")!.trigger("click");
    await flushPromises();
    expect(router.currentRoute.value.name).toBe("market");
    expect(wrapper.text()).toContain("华为充电宝 100W 12000mAh");
  });
});
