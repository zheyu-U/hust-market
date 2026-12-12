import { describe, expect, it } from "vitest";
import { demoApi } from "../api/demo";

describe("OpenAPI 充电宝样例", () => {
  it("列表和详情使用相同 ID 与金额", async () => {
    const page = await demoApi.listListings({ q: "充电宝", area: "韵苑" });
    const detail = await demoApi.getListing(page.items[0].id);

    expect(page.total).toBe(1);
    expect(detail.id).toBe("demo-powerbank");
    expect(detail.price).toEqual(page.items[0].price);
    expect(detail.price).toEqual({ mode: "amount", amountFen: 26000 });
  });

  it("六个物品分类可与出售求购条件组合筛选", async () => {
    const digital = await demoApi.listListings({ category: "digital" });
    expect(digital.items.map((item) => item.title)).toEqual(
      expect.arrayContaining(["华为充电宝 100W 12000mAh", "头戴式降噪耳机"]),
    );
    expect(digital.items.every((item) => !item.title.includes("教材"))).toBe(true);

    const studyWants = await demoApi.listListings({ kind: "want", category: "study" });
    expect(studyWants.total).toBe(1);
    expect(studyWants.items[0].title).toBe("求购操作系统教材");

    const combined = await demoApi.listListings({ kind: "want", category: ["study", "life"] });
    expect(combined.items.map((item) => item.title)).toEqual([
      "求购操作系统教材", "求购护眼台灯",
    ]);

    const transportWants = await demoApi.listListings({ kind: "want", category: "transport" });
    expect(transportWants.total).toBe(1);
    expect(transportWants.items[0].title).toBe("求购校园通勤自行车");
  });

  it("多地点示例按出售求购筛选，且不混入我的发布", async () => {
    const purple = await demoApi.listListings({ area: "紫菘" });
    expect(purple.items.map((item) => item.title)).toContain("线性代数教材 第六版");
    expect(purple.items.every((item) => item.area === "紫菘")).toBe(true);

    const wants = await demoApi.listListings({ kind: "want" });
    expect(wants.total).toBe(4);
    expect(wants.items.map((item) => item.area)).toEqual(
      expect.arrayContaining(["韵苑", "紫菘", "沁苑", null]),
    );

    const mine = await demoApi.listMyListings();
    expect(mine.items.map((item) => item.id)).toEqual(["demo-powerbank"]);

    await expect(demoApi.listListings({ q: "华为充电宝", area: "紫菘" })).resolves.toEqual({
      items: [],
      total: 0,
    });
  });

  it("每条演示帖子都有多张示例照片，且列表与详情封面一致", async () => {
    const all = await demoApi.listListings({ kind: "all", limit: 50 });
    expect(all.items.length).toBeGreaterThan(0);

    for (const summary of all.items) {
      expect(summary.coverUrl, summary.title).toMatch(/^\/media\/listings\//);

      const detail = await demoApi.getListing(summary.id);
      expect(detail.images.length, detail.title).toBeGreaterThanOrEqual(2);
      expect(detail.images[0]!.url).toBe(summary.coverUrl);
      expect(new Set(detail.images.map((image) => image.id)).size).toBe(detail.images.length);
    }
  });
});
