import { flushPromises, mount } from "@vue/test-utils";
import { createMemoryHistory, createRouter } from "vue-router";
import { describe, expect, it } from "vitest";
import App from "../App.vue";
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
  it("集市保留筛选条件并按 20 条加载更多", async () => {
    await createMany(21);
    const { wrapper } = await renderAt("/market?q=批量");

    expect(wrapper.findAll("[data-testid='listing-link']")).toHaveLength(20);
    expect(wrapper.text()).toContain("21 条帖子");
    await wrapper.get("[data-testid='load-more-market']").trigger("click");
    await flushPromises();

    expect(wrapper.findAll("[data-testid='listing-link']")).toHaveLength(21);
    expect(wrapper.find("[data-testid='load-more-market']").exists()).toBe(false);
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
