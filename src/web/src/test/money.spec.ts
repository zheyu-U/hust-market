import { describe, expect, it } from "vitest";
import { parseYuanToFen } from "../utils/listing";

describe("元到分的安全转换", () => {
  it("保留两位小数并正确识别免费", () => {
    expect(parseYuanToFen("260")).toBe(26000);
    expect(parseYuanToFen("10.5")).toBe(1050);
    expect(parseYuanToFen("10.50")).toBe(1050);
    expect(parseYuanToFen("0")).toBe(0);
  });

  it("拒绝负数、多余小数和非数字输入", () => {
    expect(parseYuanToFen("-1")).toBeNull();
    expect(parseYuanToFen("1.234")).toBeNull();
    expect(parseYuanToFen(".5")).toBeNull();
    expect(parseYuanToFen("abc")).toBeNull();
    expect(parseYuanToFen("")).toBeNull();
  });
});
