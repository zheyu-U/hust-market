import { afterEach, describe, expect, it } from "vitest";
import { applyTheme, currentTheme, toggleTheme } from "../theme";

const STORAGE_KEY = "hust-loop-theme";

afterEach(() => {
  localStorage.removeItem(STORAGE_KEY);
  delete document.documentElement.dataset.theme;
  document.head.querySelectorAll('meta[name="theme-color"]').forEach((meta) => meta.remove());
});

describe("主题切换", () => {
  it("未选择时默认回到深色，并读取已保存的选择", () => {
    expect(currentTheme()).toBe("dark");

    localStorage.setItem(STORAGE_KEY, "light");
    expect(currentTheme()).toBe("light");
  });

  it("应用主题会标记根元素并同步 theme-color", () => {
    document.head.insertAdjacentHTML("beforeend", '<meta name="theme-color" content="#121212" />');

    applyTheme("light");

    expect(document.documentElement.dataset.theme).toBe("light");
    expect(document.querySelector('meta[name="theme-color"]')?.getAttribute("content")).toBe("#ffffff");
  });

  it("切换会翻转主题并持久化选择", () => {
    const before = currentTheme();

    const next = toggleTheme();

    expect(next).not.toBe(before);
    expect(localStorage.getItem(STORAGE_KEY)).toBe(next);
    expect(document.documentElement.dataset.theme).toBe(next);

    expect(toggleTheme()).toBe(before);
  });
});
