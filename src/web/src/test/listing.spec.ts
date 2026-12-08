import { describe, expect, it } from "vitest";
import { formatArea, formatPrice, formatStatus, getListingCategory, LISTING_CATEGORIES } from "../utils/listing";

describe("帖子展示规则", () => {
  it("按分格式化金额并区分免费、报价和未标价", () => {
    expect(formatPrice({ mode: "amount", amountFen: 26000 }, "sell")).toBe("¥260");
    expect(formatPrice({ mode: "amount", amountFen: 1050 }, "sell")).toBe("¥10.50");
    expect(formatPrice({ mode: "amount", amountFen: 0 }, "sell")).toBe("免费");
    expect(formatPrice({ mode: "offer", amountFen: null }, "sell")).toBe("买家报价");
    expect(formatPrice({ mode: "offer", amountFen: null }, "want")).toBe("卖家报价");
    expect(formatPrice({ mode: "unspecified", amountFen: null }, "sell")).toBe("未标价");
  });

  it("根据供需类型显示状态", () => {
    expect(formatStatus("open", "sell")).toBe("在售");
    expect(formatStatus("closed", "sell")).toBe("已出");
    expect(formatStatus("open", "want")).toBe("求购中");
    expect(formatStatus("closed", "want")).toBe("已收到");
  });

  it("未知地点有明确文案", () => {
    expect(formatArea(null)).toBe("地点待确认");
    expect(formatArea("韵苑")).toBe("韵苑");
  });

  it("提供指定的六个物品分类并识别常见帖子", () => {
    expect(LISTING_CATEGORIES.map((category) => category.label)).toEqual([
      "生活用品", "学习用品", "运动娱乐", "交通工具", "数码设备", "其他物品",
    ]);
    expect(getListingCategory({ title: "护眼台灯" })).toBe("life");
    expect(getListingCategory({ title: "线性代数教材" })).toBe("study");
    expect(getListingCategory({ title: "260g 网球拍" })).toBe("sports");
    expect(getListingCategory({ title: "校园通勤自行车" })).toBe("transport");
    expect(getListingCategory({ title: "头戴式降噪耳机" })).toBe("digital");
    expect(getListingCategory({ title: "毕业纪念徽章" })).toBe("other");
  });
});
