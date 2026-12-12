import { flushPromises, mount } from "@vue/test-utils";
import { createMemoryHistory, createRouter } from "vue-router";
import { describe, expect, it, vi } from "vitest";
import App from "../App.vue";
import { demoApi } from "../api/demo";
import { installSharedElementTransitions } from "../router";
import { routes } from "../router/routes";

async function renderAt(path = "/market") {
  const router = createRouter({ history: createMemoryHistory(), routes });
  installSharedElementTransitions(router);
  await router.push(path);
  await router.isReady();

  const wrapper = mount(App, { attachTo: document.body, global: { plugins: [router] } });
  await flushPromises();
  return { wrapper, router };
}

describe("V2 首页与导航", () => {
  it("独立首页可以进入集市，并继续打开契约充电宝", async () => {
    const { wrapper, router } = await renderAt("/");

    expect(wrapper.get("#home-title").text()).toBe("好物不毕业");
    expect(wrapper.get(".home-lead").text()).toBe("让闲置，在校园里继续向前");
    expect(wrapper.get(".home-hero").text()).not.toContain("HUST LOOP");
    expect(wrapper.get(".home-market-link").text()).toBe("逛逛集市");
    expect(wrapper.get(".home-market-link").text()).not.toContain("→");
    expect(wrapper.get(".ambient-canvas").attributes("aria-hidden")).toBe("true");
    expect(wrapper.find("[data-testid='listing-link']").exists()).toBe(false);

    const marketLink = wrapper.findAll("a").find((link) => link.text().includes("逛逛集市"));
    expect(marketLink).toBeDefined();
    await marketLink!.trigger("click");
    await flushPromises();

    expect(router.currentRoute.value.name).toBe("market");
    expect(wrapper.text()).toContain("华为充电宝 100W 12000mAh");
  });

  it("首页品牌动画可暂停并从当前位置继续", async () => {
    const { wrapper } = await renderAt("/");
    const artwork = wrapper.get("[data-testid='brand-animation']");
    const scene = artwork.get("[data-testid='brand-scene']");
    const pauseAnimations = vi.fn();
    const unpauseAnimations = vi.fn();
    Object.defineProperties(scene.element, {
      pauseAnimations: { value: pauseAnimations },
      unpauseAnimations: { value: unpauseAnimations },
    });
    expect(scene.attributes("role")).toBe("img");
    expect(artwork.find("[role='status']").exists()).toBe(false);

    await wrapper.get("button[aria-label='暂停品牌动画']").trigger("click");

    expect(pauseAnimations).toHaveBeenCalledTimes(1);
    expect(artwork.classes()).toContain("is-paused");
    expect(artwork.text()).not.toContain("动画已暂停");

    await wrapper.get("button[aria-label='播放品牌动画']").trigger("click");
    expect(unpauseAnimations).toHaveBeenCalledTimes(1);
    expect(artwork.classes()).not.toContain("is-paused");
    expect(artwork.find("[role='status']").exists()).toBe(false);
  });

  it("深浅主题共用首页组件，切换时保留品牌动画的暂停状态", async () => {
    localStorage.setItem("hust-loop-theme", "light");
    try {
      const { wrapper } = await renderAt("/");
      const scene = wrapper.get("[data-testid='brand-scene']");
      const categoryTrack = wrapper.get("[data-testid='category-track']");

      expect(document.documentElement.dataset.theme).toBe("light");
      await wrapper.get("button[aria-label='暂停品牌动画']").trigger("click");
      await wrapper.get("button[aria-label='切换到深色模式']").trigger("click");

      expect(document.documentElement.dataset.theme).toBe("dark");
      expect(wrapper.get("[data-testid='brand-scene']").element).toBe(scene.element);
      expect(wrapper.get("[data-testid='category-track']").element).toBe(categoryTrack.element);
      expect(wrapper.get("[data-testid='brand-animation']").classes()).toContain("is-paused");
      expect(wrapper.find("button[aria-label='播放品牌动画']").exists()).toBe(true);
    } finally {
      localStorage.removeItem("hust-loop-theme");
    }
  });

  it("六种集市分类组成无缝循环卡片，并保留可访问的分类入口", async () => {
    const { wrapper } = await renderAt("/");
    const carousel = wrapper.get(".home-category-carousel");
    const groups = carousel.findAll(".category-group");

    expect(groups).toHaveLength(2);
    expect(wrapper.find(".home-feature-strip").exists()).toBe(false);
    expect(carousel.find("[data-testid='category-track']").exists()).toBe(true);

    const cards = groups[0]!.findAll(".category-card");
    expect(cards.map((card) => card.attributes("data-category"))).toEqual([
      "digital", "books", "sports", "life", "commute", "other",
    ]);
    expect(cards.map((card) => card.get(".category-card-header strong").text())).toEqual([
      "数码电子", "教材书籍", "运动户外", "生活好物", "通勤出行", "其他闲置",
    ]);
    expect(groups[0]!.findAll(".category-artwork")).toHaveLength(6);
    expect(groups[1]!.attributes("aria-hidden")).toBe("true");
    expect(groups[1]!.findAll(".category-card").every((card) => card.attributes("tabindex") === "-1")).toBe(true);
    expect(cards.every((card) => card.attributes("href")?.startsWith("/market"))).toBe(true);
  });

  it("三组首页故事均可切换漫画步骤，且不显示底部说明与播放控制", async () => {
    const { wrapper } = await renderAt("/");

    expect(wrapper.findAll("[data-testid='home-story-section']")).toHaveLength(3);
    expect(wrapper.text()).toContain("需求与闲置，在校园里彼此靠近。");
    expect(wrapper.text()).toContain("交接不是结束，而是下一次使用。");
    expect(wrapper.text()).toContain("不参与支付或担保交易");
    expect(wrapper.findAll(".story-footnote, .story-controls")).toHaveLength(0);
    expect(wrapper.text()).not.toContain("暂停动画");
    expect(wrapper.text()).not.toContain("从头播放");

    const offer = wrapper.get("[data-story='offer']");
    await offer.get("[data-step='draft']").trigger("click");
    expect(offer.get("[data-testid='offer-comic']").attributes("data-stage")).toBe("draft");
    expect(offer.get("[data-step='draft']").attributes("aria-pressed")).toBe("true");

    const meet = wrapper.get("[data-story='meet']");
    await meet.get("[data-step='contact']").trigger("click");
    expect(meet.get("[data-testid='meet-comic']").attributes("data-stage")).toBe("contact");

    const loop = wrapper.get("[data-story='loop']");
    await loop.get("[data-step='reuse']").trigger("click");
    expect(loop.get("[data-testid='loop-comic']").attributes("data-stage")).toBe("reuse");
  });

  it("滚动分区进入视口后渐显，并启用主视觉视差", async () => {
    const callbacks: IntersectionObserverCallback[] = [];
    const observedElements: Element[] = [];
    const observe = vi.fn((element: Element) => { observedElements.push(element); });
    const unobserve = vi.fn();
    vi.stubGlobal("IntersectionObserver", class {
      constructor(callback: IntersectionObserverCallback) {
        callbacks.push(callback);
      }
      observe = observe;
      unobserve = unobserve;
      disconnect = vi.fn();
    });
    const addEventListener = vi.spyOn(window, "addEventListener");

    const { wrapper } = await renderAt("/");
    const categoryCarousel = wrapper.get(".home-category-carousel");

    expect(observe).toHaveBeenCalledTimes(5);
    expect(categoryCarousel.classes()).not.toContain("is-visible");
    expect(addEventListener).toHaveBeenCalledWith("scroll", expect.any(Function), { passive: true });

    const homeCallback = callbacks[observedElements.indexOf(categoryCarousel.element)]!;
    homeCallback([
      { isIntersecting: true, target: categoryCarousel.element } as IntersectionObserverEntry,
    ], { unobserve } as unknown as IntersectionObserver);

    expect(categoryCarousel.classes()).toContain("is-visible");
    expect(unobserve).toHaveBeenCalledWith(categoryCarousel.element);
  });

  it("减少动态效果时直接展示滚动分区并关闭视差", async () => {
    vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: true }));
    const addEventListener = vi.spyOn(window, "addEventListener");

    const { wrapper } = await renderAt("/");

    expect(wrapper.findAll("[data-reveal].is-visible")).toHaveLength(2);
    expect(wrapper.get(".home-page").classes()).not.toContain("motion-ready");
    expect(addEventListener).not.toHaveBeenCalledWith("scroll", expect.any(Function), { passive: true });
    expect(wrapper.get("[data-testid='brand-animation']").classes()).toContain("is-paused");
    expect(wrapper.findAll("[data-story].is-paused")).toHaveLength(3);
    expect(wrapper.find("button[aria-label='播放品牌动画']").exists()).toBe(true);
  });
});

describe("集市与详情共享元素转场", () => {
  it("前进和返回都复用同一张封面，并在结束后清理状态", async () => {
    const image = await demoApi.uploadImage(new File(["image"], "cover.jpg", { type: "image/jpeg" }));
    const listing = await demoApi.createListing({
      kind: "sell",
      title: "带照片的充电宝",
      description: "可当面验货",
      sourceText: "",
      area: "韵苑",
      price: { mode: "amount", amountFen: 26000 },
      imageIds: [image.id],
      qq: "00000000",
    });
    const sharedNames: string[] = [];
    const readSharedName = () => {
      const cover = document.querySelector<HTMLElement>(".detail-gallery")
        || document.querySelector<HTMLElement>(`[data-listing-id='${listing.id}'] .listing-cover`);
      return cover?.style.getPropertyValue("view-transition-name") || "";
    };
    const startViewTransition = vi.fn((update: () => void | Promise<void>) => {
      const finished = (async () => {
        sharedNames.push(readSharedName());
        await update();
        sharedNames.push(readSharedName());
      })();
      return { finished };
    });
    const originalDescriptor = Object.getOwnPropertyDescriptor(document, "startViewTransition");
    Object.defineProperty(document, "startViewTransition", { configurable: true, value: startViewTransition });

    try {
      const { wrapper, router } = await renderAt("/market?q=带照片的充电宝");
      expect(wrapper.get(".listing-cover img").attributes("src")).toBe(image.url);
      await wrapper.get("[data-testid='listing-link']").trigger("click");
      await flushPromises();

      expect(router.currentRoute.value.name).toBe("listing-detail");
      expect(wrapper.get(".detail-gallery img").attributes("src")).toBe(image.url);
      expect(startViewTransition).toHaveBeenCalledTimes(1);
      expect(sharedNames).toEqual(["listing-cover", "listing-cover"]);
      expect(document.documentElement.classList.contains("shared-element-transition")).toBe(false);

      await wrapper.get(".back-link").trigger("click");
      await flushPromises();

      expect(router.currentRoute.value.name).toBe("market");
      expect(startViewTransition).toHaveBeenCalledTimes(2);
      expect(sharedNames.slice(2)).toEqual(["listing-cover", "listing-cover"]);
      expect(document.documentElement.classList.contains("shared-element-transition")).toBe(false);
    } finally {
      if (originalDescriptor) Object.defineProperty(document, "startViewTransition", originalDescriptor);
      else Reflect.deleteProperty(document, "startViewTransition");
    }
  });
});

describe("第一阶段：集市列表接详情", () => {
  it("让同一件契约充电宝从列表进入详情", async () => {
    const { wrapper, router } = await renderAt("/market?kind=sell&q=充电宝&area=韵苑&category=digital");

    expect(wrapper.text()).toContain("华为充电宝 100W 12000mAh");
    expect(wrapper.text()).toContain("¥260");
    expect(wrapper.text()).toContain("韵苑");
    expect(wrapper.get("[data-testid='listing-link']").attributes("aria-label")).toBe("查看华为充电宝 100W 12000mAh");

    await wrapper.get("[data-testid='listing-link']").trigger("click");
    await flushPromises();

    expect(router.currentRoute.value.name).toBe("listing-detail");
    expect(router.currentRoute.value.params.id).toBe("demo-powerbank");
    expect(wrapper.get("[data-testid='detail-title']").text()).toBe(
      "华为充电宝 100W 12000mAh",
    );
    expect(wrapper.text()).toContain("¥260");
    expect(wrapper.text()).toContain("全新未拆封。");
    expect(wrapper.get("[data-testid='detail-qq']").text()).toBe("00000000");

    await wrapper.get(".back-link").trigger("click");
    await flushPromises();
    expect(router.currentRoute.value.query).toEqual({ kind: "sell", q: "充电宝", area: "韵苑", category: "digital" });
    expect(wrapper.findAll("[data-testid='listing-link']")).toHaveLength(1);
  });

  it("详情独立链接可直接打开，并复制卖家 QQ", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });

    const { wrapper, router } = await renderAt("/listings/demo-powerbank");
    await wrapper.get("[data-testid='copy-qq']").trigger("click");
    await flushPromises();

    expect(writeText).toHaveBeenCalledWith("00000000");
    expect(wrapper.get("[data-testid='copy-qq']").text()).toBe("已复制");
    expect(wrapper.get("[data-testid='copy-qq']").classes()).toContain("copied");

    await wrapper.get(".back-link").trigger("click");
    await flushPromises();
    expect(router.currentRoute.value.fullPath).toBe("/market");
  });

  it("全部、出售与求购分区展示多地点示例", async () => {
    const { wrapper } = await renderAt();

    expect(wrapper.findAll("[data-testid='listing-link']")).toHaveLength(8);
    expect(wrapper.text()).toContain("线性代数教材 第六版");
    expect(wrapper.text()).toContain("求购操作系统教材");
    expect(wrapper.get("button[aria-label='看全部帖子']").attributes("aria-pressed")).toBe("true");

    await wrapper.get("button[aria-label='逛在售']").trigger("click");
    await flushPromises();
    expect(wrapper.findAll("[data-testid='listing-link']")).toHaveLength(4);
    expect(wrapper.text()).toContain("线性代数教材 第六版");
    expect(wrapper.text()).toContain("头戴式降噪耳机");
    expect(wrapper.text()).toContain("紫菘");
    expect(wrapper.text()).toContain("沁苑");

    await wrapper.get("button[aria-label='看求购']").trigger("click");
    await flushPromises();

    expect(wrapper.findAll("[data-testid='listing-link']")).toHaveLength(4);
    expect(wrapper.text()).toContain("求购操作系统教材");
    expect(wrapper.text()).toContain("求购护眼台灯");
    expect(wrapper.text()).toContain("求购校园通勤自行车");
    expect(wrapper.text()).toContain("求购千兆路由器");
    expect(wrapper.text()).toContain("地点待确认");
  });

  it("分类支持多选、取消和重置，并保留帖子类型", async () => {
    const { wrapper, router } = await renderAt("/market?kind=sell&category=study");

    expect(wrapper.findAll(".category-filter button").map((button) => button.text())).toEqual([
      "全部", "生活用品", "学习用品", "运动娱乐", "交通工具", "数码设备", "其他物品",
    ]);
    expect(wrapper.findAll("[data-testid='listing-link']")).toHaveLength(1);
    expect(wrapper.text()).toContain("线性代数教材 第六版");
    expect(wrapper.text()).not.toContain("华为充电宝 100W 12000mAh");
    expect(wrapper.get("[data-testid='category-study']").attributes("aria-checked")).toBe("true");
    expect(wrapper.get(".market-showcase-story h2").text()).toBe("宿舍生活站");
    expect(wrapper.findAll(".market-showcase-product img").map((image) => image.attributes("src"))).toEqual([
      "/media/categories/life-lamp.jpg", "/media/categories/life-bed-curtain.png",
    ]);
    expect(wrapper.get(".market-showcase-products").text()).toBe("");

    await wrapper.get("button[aria-label='看求购']").trigger("click");
    await flushPromises();
    expect(router.currentRoute.value.query).toMatchObject({ kind: "want", category: "study" });
    expect(wrapper.text()).toContain("求购操作系统教材");
    expect(wrapper.text()).not.toContain("求购护眼台灯");

    await wrapper.get("[data-testid='category-life']").trigger("click");
    await flushPromises();
    expect(router.currentRoute.value.query.category).toEqual(["study", "life"]);
    expect(wrapper.get("[data-testid='category-study']").attributes("aria-checked")).toBe("true");
    expect(wrapper.get("[data-testid='category-life']").attributes("aria-checked")).toBe("true");
    expect(wrapper.get("[data-testid='category-all']").attributes("aria-pressed")).toBe("false");
    expect(wrapper.get(".market-showcase-story h2").text()).toBe("宿舍生活站");
    expect(wrapper.findAll(".market-showcase-product img").map((image) => image.attributes("src"))).toEqual([
      "/media/categories/life-lamp.jpg", "/media/categories/life-bed-curtain.png",
    ]);
    expect(wrapper.text()).toContain("求购护眼台灯");
    expect(wrapper.text()).toContain("求购操作系统教材");

    await wrapper.get("[data-testid='category-study']").trigger("click");
    await flushPromises();
    expect(router.currentRoute.value.query).toMatchObject({ kind: "want", category: "life" });
    expect(wrapper.get("[data-testid='category-study']").attributes("aria-checked")).toBe("false");
    expect(wrapper.text()).toContain("求购护眼台灯");
    expect(wrapper.text()).not.toContain("求购操作系统教材");

    await wrapper.get("[data-testid='category-all']").trigger("click");
    await flushPromises();
    expect(router.currentRoute.value.query).toEqual({ kind: "want" });
    expect(wrapper.get("[data-testid='category-all']").attributes("aria-pressed")).toBe("true");
    expect(wrapper.get("[data-testid='category-life']").attributes("aria-checked")).toBe("false");
    expect(wrapper.text()).toContain("求购护眼台灯");
    expect(wrapper.text()).toContain("求购操作系统教材");
  });

  it("轮播提供键盘与触屏可用的暂停和继续控制", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const { wrapper } = await renderAt("/market");
    const toggle = wrapper.get("[data-testid='showcase-toggle']");
    const initialTitle = wrapper.get(".market-showcase-story h2").text();

    expect(toggle.attributes("aria-label")).toBe("暂停分类主题轮播");
    expect(toggle.attributes("aria-pressed")).toBe("false");
    await toggle.trigger("click");
    await vi.advanceTimersByTimeAsync(6000);

    expect(wrapper.get(".market-showcase-story h2").text()).toBe(initialTitle);
    expect(wrapper.get("[data-testid='showcase-toggle']").attributes("aria-label")).toBe("继续分类主题轮播");
    expect(wrapper.get("[data-testid='showcase-toggle']").attributes("aria-pressed")).toBe("true");

    await wrapper.get("[data-testid='showcase-toggle']").trigger("click");
    await vi.advanceTimersByTimeAsync(6000);
    expect(wrapper.get(".market-showcase-story h2").text()).not.toBe(initialTitle);
    expect(wrapper.get("[data-testid='showcase-toggle']").attributes("aria-pressed")).toBe("false");
  });

  it("无结果时仅保留简要提示，并可通过地区框恢复结果", async () => {
    const { wrapper } = await renderAt("/market?q=华为充电宝");

    await wrapper.get("[data-testid='area-紫菘']").trigger("click");
    await flushPromises();
    const emptyState = wrapper.get(".state-panel");
    expect(emptyState.text()).toContain("这里还没有相关帖子");
    expect(emptyState.find("p").exists()).toBe(false);
    expect(emptyState.find(".state-actions").exists()).toBe(false);
    expect(emptyState.findAll("button, a")).toHaveLength(0);

    await wrapper.get("[data-testid='area-all']").trigger("click");
    await flushPromises();
    expect(wrapper.text()).toContain("华为充电宝 100W 12000mAh");
  });
});
