import { describe, expect, it } from "vitest";
import { demoApi } from "../api/demo";

describe("发布与管理演示数据", () => {
  it("保留网球拍重量并将带价来识别为报价", async () => {
    const draft = await demoApi.generateDraft({
      kind: "sell",
      sourceText: "出 260g 的网球拍，带价来",
      imageIds: [],
    });

    expect(draft.title).toBe("网球拍");
    expect(draft.description).toContain("260g");
    expect(draft.price).toEqual({ mode: "offer", amountFen: null });
  });

  it("支持纯图片输入生成可编辑的空标题草稿", async () => {
    const image = await demoApi.uploadImage(new File(["cover"], "textbook.png", { type: "image/png" }));
    const draft = await demoApi.generateDraft({ kind: "want", sourceText: "", imageIds: [image.id] });

    expect(draft.title).toBeNull();
    expect(draft.kind).toBe("want");
    expect(draft.price).toEqual({ mode: "unspecified", amountFen: null });
  });

  it("创建、改价、关闭后从默认列表移除并保留旧详情", async () => {
    const created = await demoApi.createListing({
      kind: "sell",
      title: "测试置物架",
      description: "九成新",
      sourceText: "出置物架，80r",
      area: "韵苑",
      price: { mode: "amount", amountFen: 8000 },
      imageIds: [],
      qq: "12345678",
    });

    const updated = await demoApi.updateListing(created.id, {
      price: { mode: "amount", amountFen: 9000 },
    });
    expect(updated.price).toEqual({ mode: "amount", amountFen: 9000 });
    expect(updated.title).toBe("测试置物架");

    const closed = await demoApi.updateListing(created.id, { status: "closed" });
    expect(closed.status).toBe("closed");
    expect((await demoApi.getListing(created.id)).status).toBe("closed");
    expect((await demoApi.listListings({ q: "测试置物架" })).total).toBe(0);
    expect((await demoApi.listMyListings()).items.some((item) => item.id === created.id)).toBe(true);
    expect(await demoApi.updateListing(created.id, { status: "closed" })).toEqual(closed);
  });
});
