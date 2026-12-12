import { describe, expect, it, vi } from "vitest";
import { ApiError } from "../api/errors";
import { httpApi } from "../api/http";

function jsonResponse(body: unknown, ok = true, status = 200): Response {
  return {
    ok,
    status,
    json: vi.fn().mockResolvedValue(body),
  } as unknown as Response;
}

describe("同源 API 客户端", () => {
  it("生成契约查询参数，忽略空白关键词和全校条件", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ items: [], total: 0 }));
    vi.stubGlobal("fetch", fetchMock);

    await httpApi.listListings({ q: "  充电宝  ", area: "全校" });

    const [url, init] = fetchMock.mock.calls[0];
    const target = new URL(url, "http://localhost");
    expect(target.pathname).toBe("/api/listings");
    expect(target.searchParams.get("kind")).toBe("sell");
    expect(target.searchParams.get("q")).toBe("充电宝");
    expect(target.searchParams.has("area")).toBe(false);
    expect(init.credentials).toBe("same-origin");
  });

  it("多个分类沿用游标读取旧帖，并在前端合并分页", async () => {
    const before = { id: "newer", createdAt: "2026-12-10T00:00:00.000Z" };
    const headphones = { id: "headphones", createdAt: "2026-12-08T00:00:00.000Z", title: "头戴式降噪耳机" };
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(jsonResponse({
        items: [{ title: "护眼台灯" }, headphones],
        total: 3,
      }))
      .mockResolvedValueOnce(jsonResponse({ items: [{ title: "华为充电宝" }], total: 1 }));
    vi.stubGlobal("fetch", fetchMock);

    const result = await httpApi.listListings({ kind: "all", category: ["digital", "life"], limit: 2, offset: 1, before });

    expect(result.total).toBe(3);
    expect(result.items.map((item) => item.title)).toEqual(["头戴式降噪耳机", "华为充电宝"]);
    const target = new URL(fetchMock.mock.calls[0][0], "http://localhost");
    expect(target.searchParams.has("category")).toBe(false);
    expect(target.searchParams.get("kind")).toBe("all");
    expect(target.searchParams.get("limit")).toBe("50");
    expect(target.searchParams.get("offset")).toBe("0");
    expect(target.searchParams.get("beforeId")).toBe(before.id);
    expect(target.searchParams.get("beforeCreatedAt")).toBe(before.createdAt);

    const next = new URL(fetchMock.mock.calls[1][0], "http://localhost");
    expect(next.searchParams.get("beforeId")).toBe(headphones.id);
    expect(next.searchParams.get("beforeCreatedAt")).toBe(headphones.createdAt);
  });

  it("对详情 ID 进行 URL 编码", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({}));
    vi.stubGlobal("fetch", fetchMock);

    await httpApi.getListing("a/b?");

    expect(fetchMock.mock.calls[0][0]).toBe("/api/listings/a%2Fb%3F");
  });

  it("统一解析服务端错误体", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse(
        { error: { code: "NOT_FOUND", message: "找不到该帖子" } },
        false,
        404,
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    const request = httpApi.getListing("missing");
    await expect(request).rejects.toMatchObject({
      name: "ApiError",
      status: 404,
      code: "NOT_FOUND",
      message: "找不到该帖子",
    });
  });

  it("把网络异常转换为一致的错误提示", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));

    await expect(httpApi.getListing("demo-powerbank")).rejects.toEqual(
      expect.objectContaining<Partial<ApiError>>({
        code: "NETWORK_ERROR",
        status: 0,
      }),
    );
  });
});
