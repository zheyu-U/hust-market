import { describe, expect, it, vi } from "vitest";
import { httpApi } from "../api/http";

function jsonResponse(body: unknown): Response {
  return { ok: true, status: 200, json: vi.fn().mockResolvedValue(body) } as unknown as Response;
}

describe("发布与管理 HTTP 请求", () => {
  it("以 multipart 上传单张图片并保留浏览器 Cookie", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ id: "image-1", url: "/images/1" }));
    vi.stubGlobal("fetch", fetchMock);
    const file = new File(["image"], "cover.png", { type: "image/png" });

    await httpApi.uploadImage(file);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/uploads");
    expect(init.method).toBe("POST");
    expect(init.credentials).toBe("same-origin");
    expect(init.body).toBeInstanceOf(FormData);
    expect(init.body.get("file")).toBe(file);
    expect(init.headers.get("Content-Type")).toBeNull();
  });

  it("分别发送草稿和确认发布请求", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({}));
    vi.stubGlobal("fetch", fetchMock);
    const draftInput = { kind: "sell" as const, sourceText: "出网球拍", imageIds: [] };
    const createInput = {
      ...draftInput,
      category: "sports" as const,
      title: "网球拍",
      description: "260g",
      area: null,
      price: { mode: "offer" as const, amountFen: null },
      qq: "12345678",
      wechat: "campus-racket",
      phone: "",
    };

    await httpApi.generateDraft(draftInput);
    await httpApi.createListing(createInput);

    expect(fetchMock.mock.calls[0][0]).toBe("/api/drafts");
    expect(fetchMock.mock.calls[0][1].method).toBe("POST");
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual(draftInput);
    expect(fetchMock.mock.calls[1][0]).toBe("/api/listings");
    expect(JSON.parse(fetchMock.mock.calls[1][1].body)).toEqual(createInput);
    expect(fetchMock.mock.calls[1][1].headers.get("Content-Type")).toBe("application/json");
  });

  it("读取个人分页并仅发送关闭状态", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({}));
    vi.stubGlobal("fetch", fetchMock);

    await httpApi.listMyListings({ limit: 10, offset: 20 });
    await httpApi.updateListing("listing/1", { status: "closed" });

    expect(fetchMock.mock.calls[0][0]).toBe("/api/me/listings?limit=10&offset=20");
    expect(fetchMock.mock.calls[1][0]).toBe("/api/listings/listing%2F1");
    expect(fetchMock.mock.calls[1][1].method).toBe("PATCH");
    expect(JSON.parse(fetchMock.mock.calls[1][1].body)).toEqual({ status: "closed" });
  });
});
