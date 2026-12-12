import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

import { buildApp } from "../src/app.js";
import type { CreateListingInput, ListingDetail, ListingPage } from "../src/types.js";

const powerBank: CreateListingInput = {
  kind: "sell",
  title: "华为充电宝 100W 12000mAh",
  description: "全新未拆封。",
  sourceText: "260r 出华为 100W 充电宝 12000mAh，全新未拆封",
  area: "韵苑",
  price: { mode: "amount", amountFen: 26000 },
  imageIds: [],
  qq: "00000000",
};

function ownerCookie(response: {
  headers: Record<string, string | string[] | undefined>;
}): string {
  const header = response.headers["set-cookie"];
  const values = Array.isArray(header) ? header : [header];
  const cookie = values.find((value) => value?.startsWith("market_owner="));
  assert.ok(cookie);
  return cookie.split(";", 1)[0] as string;
}

test("发布后用另一会话搜索、打开详情，并按 Cookie 区分管理权", async (t) => {
  const app = await buildApp({ databasePath: ":memory:" });
  t.after(() => app.close());

  const created = await app.inject({
    method: "POST",
    url: "/api/listings",
    payload: powerBank,
  });
  assert.equal(created.statusCode, 201);
  assert.match(created.headers["set-cookie"] as string, /HttpOnly/);
  const createdBody = created.json();
  assert.equal(createdBody.kind, "sell");
  assert.deepEqual(createdBody.price, { mode: "amount", amountFen: 26000 });
  assert.equal(createdBody.description, "全新未拆封。");
  assert.equal(createdBody.canEdit, true);

  const owner = ownerCookie(created);
  const mine = await app.inject({
    method: "GET",
    url: `/api/listings/${createdBody.id}`,
    headers: { cookie: owner },
  });
  assert.equal(mine.json().canEdit, true);

  const visitor = await app.inject({
    method: "GET",
    url: `/api/listings/${createdBody.id}`,
  });
  assert.equal(visitor.statusCode, 200);
  assert.equal(visitor.json().canEdit, false);
  assert.equal(visitor.json().qq, "00000000");
  assert.equal(visitor.headers["cache-control"], "private, no-store");

  const page = await app.inject({
    method: "GET",
    url: `/api/listings?q=${encodeURIComponent("充电宝")}&area=${encodeURIComponent("韵苑")}`,
  });
  assert.equal(page.statusCode, 200);
  assert.equal(page.json().total, 1);
  assert.equal(page.json().items[0].title, powerBank.title);

  const otherArea = await app.inject({
    method: "GET",
    url: `/api/listings?area=${encodeURIComponent("紫菘")}`,
  });
  assert.deepEqual(otherArea.json(), { items: [], total: 0 });
});

test("默认只查出售，求购和空价格按契约返回", async (t) => {
  const app = await buildApp({ databasePath: ":memory:" });
  t.after(() => app.close());

  const want: CreateListingInput = {
    kind: "want",
    title: "收网球拍",
    description: "260g，带价来",
    sourceText: "收 260g 的网球拍，带价来",
    area: null,
    price: { mode: "offer", amountFen: null },
    imageIds: [],
    qq: "12345678",
  };
  const created = await app.inject({
    method: "POST",
    url: "/api/listings",
    payload: want,
  });
  assert.equal(created.statusCode, 201);
  assert.deepEqual(created.json().price, { mode: "offer", amountFen: null });

  const sells = await app.inject({ method: "GET", url: "/api/listings" });
  assert.equal(sells.json().total, 0);

  const wants = await app.inject({
    method: "GET",
    url: "/api/listings?kind=want",
  });
  assert.equal(wants.json().total, 1);
  assert.equal(wants.json().items[0].kind, "want");
});

test("全部模式按时间和 ID 翻页，支持期间发新帖和结束游标帖子", async (t) => {
  const app = await buildApp({ databasePath: ":memory:" });
  t.after(() => app.close());
  t.mock.timers.enable({ apis: ["Date"], now: Date.parse("2026-12-07T10:00:00Z") });

  const sell = await app.inject({ method: "POST", url: "/api/listings", payload: powerBank });
  const want = await app.inject({
    method: "POST",
    url: "/api/listings",
    payload: { ...powerBank, kind: "want" },
  });
  assert.equal(sell.statusCode, 201);
  assert.equal(want.statusCode, 201);

  const originalIds = [sell.json<ListingDetail>().id, want.json<ListingDetail>().id].sort().reverse();
  const first = await app.inject({ method: "GET", url: "/api/listings?kind=all&limit=1" });
  const firstPage = first.json<ListingPage>();
  assert.equal(firstPage.total, 2);
  assert.deepEqual(firstPage.items.map((item) => item.id), originalIds.slice(0, 1));
  const { id, createdAt } = firstPage.items[0]!;

  t.mock.timers.tick(1000);
  const newListing = await app.inject({ method: "POST", url: "/api/listings", payload: powerBank });
  assert.equal(newListing.statusCode, 201);

  const pageQuery = new URLSearchParams({ kind: "all", limit: "1", beforeCreatedAt: createdAt, beforeId: id });
  const next = await app.inject({ method: "GET", url: `/api/listings?${pageQuery}` });
  assert.equal(next.statusCode, 200);
  assert.equal(next.json<ListingPage>().total, 1);
  assert.deepEqual(next.json<ListingPage>().items.map((item) => item.id), originalIds.slice(1));

  const closed = await app.inject({
    method: "PATCH",
    url: `/api/listings/${id}`,
    headers: { cookie: ownerCookie(sell.json<ListingDetail>().id === id ? sell : want) },
    payload: { status: "closed" },
  });
  assert.equal(closed.statusCode, 200);
  const afterClose = await app.inject({ method: "GET", url: `/api/listings?${pageQuery}` });
  assert.deepEqual(afterClose.json(), next.json());

  pageQuery.delete("beforeId");
  const incomplete = await app.inject({ method: "GET", url: `/api/listings?${pageQuery}` });
  assert.equal(incomplete.statusCode, 400);
  assert.equal(incomplete.json().error.field, "beforeId");
});

test("非法字段和不存在详情返回契约错误", async (t) => {
  const app = await buildApp({ databasePath: ":memory:" });
  t.after(() => app.close());

  const invalid = await app.inject({
    method: "POST",
    url: "/api/listings",
    payload: { ...powerBank, qq: "not-a-number" },
  });
  assert.equal(invalid.statusCode, 400);
  assert.equal(invalid.json().error.code, "INVALID_INPUT");

  const unknownImage = await app.inject({
    method: "POST",
    url: "/api/listings",
    payload: { ...powerBank, imageIds: ["missing-image"] },
  });
  assert.equal(unknownImage.statusCode, 400);
  assert.equal(unknownImage.json().error.field, "imageIds");

  const missing = await app.inject({
    method: "GET",
    url: "/api/listings/not-found",
  });
  assert.equal(missing.statusCode, 404);
  assert.equal(missing.json().error.code, "NOT_FOUND");
});

test("畸形请求体和超大分页偏移不触发内部错误", async (t) => {
  const app = await buildApp({ databasePath: ":memory:" });
  t.after(() => app.close());

  const malformed = await app.inject({
    method: "POST",
    url: "/api/listings",
    headers: { "content-type": "application/json" },
    payload: "{",
  });
  assert.equal(malformed.statusCode, 400);
  assert.equal(malformed.json().error.code, "INVALID_INPUT");

  for (const path of ["/api/listings", "/api/me/listings"]) {
    const page = await app.inject({
      method: "GET",
      url: `${path}?offset=100000000000000000000`,
    });
    assert.equal(page.statusCode, 200);
    assert.deepEqual(page.json(), { items: [], total: 0 });
  }
});

test("我的发布、局部编辑和关闭帖子遵循所有权与状态约束", async (t) => {
  const app = await buildApp({ databasePath: ":memory:" });
  t.after(() => app.close());

  const anonymous = await app.inject({ method: "GET", url: "/api/me/listings" });
  assert.deepEqual(anonymous.json(), { items: [], total: 0 });

  const created = await app.inject({
    method: "POST",
    url: "/api/listings",
    payload: powerBank,
  });
  const id = created.json().id;
  const owner = ownerCookie(created);

  const emptyUpdate = await app.inject({
    method: "PATCH",
    url: `/api/listings/${id}`,
    headers: { cookie: owner },
    payload: {},
  });
  assert.equal(emptyUpdate.statusCode, 400);

  const unauthenticated = await app.inject({
    method: "PATCH",
    url: `/api/listings/${id}`,
    payload: { status: "closed" },
  });
  assert.equal(unauthenticated.statusCode, 401);
  assert.equal(unauthenticated.json().error.code, "OWNER_REQUIRED");

  const another = await app.inject({
    method: "POST",
    url: "/api/listings",
    payload: { ...powerBank, title: "另一用户的帖子" },
  });
  const forbidden = await app.inject({
    method: "PATCH",
    url: `/api/listings/${id}`,
    headers: { cookie: ownerCookie(another) },
    payload: { price: { mode: "amount", amountFen: 100 } },
  });
  assert.equal(forbidden.statusCode, 403);
  assert.equal(forbidden.json().error.code, "FORBIDDEN");

  const edited = await app.inject({
    method: "PATCH",
    url: `/api/listings/${id}`,
    headers: { cookie: owner },
    payload: { price: { mode: "amount", amountFen: 20000 }, area: null },
  });
  assert.equal(edited.statusCode, 200);
  assert.equal(edited.json().price.amountFen, 20000);
  assert.equal(edited.json().area, null);
  assert.equal(edited.json().title, powerBank.title);

  const closed = await app.inject({
    method: "PATCH",
    url: `/api/listings/${id}`,
    headers: { cookie: owner },
    payload: { status: "closed" },
  });
  assert.equal(closed.statusCode, 200);
  assert.equal(closed.json().status, "closed");
  assert.equal(closed.json().canEdit, true);

  const repeatedClose = await app.inject({
    method: "PATCH",
    url: `/api/listings/${id}`,
    headers: { cookie: owner },
    payload: { status: "closed" },
  });
  assert.equal(repeatedClose.statusCode, 200);

  const closedEdit = await app.inject({
    method: "PATCH",
    url: `/api/listings/${id}`,
    headers: { cookie: owner },
    payload: { title: "已结束后不能改" },
  });
  assert.equal(closedEdit.statusCode, 409);
  assert.equal(closedEdit.json().error.code, "LISTING_CLOSED");

  const feed = await app.inject({ method: "GET", url: "/api/listings" });
  assert.equal(feed.json().total, 1);
  assert.equal(feed.json().items[0].title, "另一用户的帖子");
  const oldLink = await app.inject({ method: "GET", url: `/api/listings/${id}` });
  assert.equal(oldLink.statusCode, 200);
  assert.equal(oldLink.json().status, "closed");
  assert.equal(oldLink.json().canEdit, false);

  const mine = await app.inject({
    method: "GET",
    url: "/api/me/listings",
    headers: { cookie: owner },
  });
  assert.equal(mine.json().total, 1);
  assert.equal(mine.json().items[0].status, "closed");
  const otherMine = await app.inject({
    method: "GET",
    url: "/api/me/listings",
    headers: { cookie: ownerCookie(another) },
  });
  assert.equal(otherMine.json().total, 1);
  assert.equal(otherMine.json().items[0].title, "另一用户的帖子");
});

test("关闭服务后 SQLite 中的帖子仍然存在", async (t) => {
  const directory = mkdtempSync(join(tmpdir(), "hust-market-"));
  const databasePath = join(directory, "market.sqlite");

  const first = await buildApp({ databasePath });
  const created = await first.inject({
    method: "POST",
    url: "/api/listings",
    payload: powerBank,
  });
  assert.equal(created.statusCode, 201);
  await first.close();

  const second = await buildApp({ databasePath });
  const page = await second.inject({ method: "GET", url: "/api/listings" });
  assert.equal(page.json().total, 1);
  assert.equal(page.json().items[0].title, powerBank.title);
  await second.close();
});

test("联系方式至少填一项，微信可按文本填写并单独用于发布", async (t) => {
  const app = await buildApp({ databasePath: ":memory:" });
  t.after(() => app.close());

  const noContact = await app.inject({
    method: "POST",
    url: "/api/listings",
    payload: { ...powerBank, qq: undefined },
  });
  assert.equal(noContact.statusCode, 400);
  assert.equal(noContact.json().error.field, "qq");

  const badQq = await app.inject({
    method: "POST",
    url: "/api/listings",
    payload: { ...powerBank, qq: "abc" },
  });
  assert.equal(badQq.statusCode, 400);

  const blankWechat = await app.inject({
    method: "POST",
    url: "/api/listings",
    payload: { ...powerBank, qq: undefined, wechat: "  " },
  });
  assert.equal(blankWechat.statusCode, 400);

  const badPhone = await app.inject({
    method: "POST",
    url: "/api/listings",
    payload: { ...powerBank, qq: "12345678", phone: "12345" },
  });
  assert.equal(badPhone.statusCode, 400);

  const wechatOnly = await app.inject({
    method: "POST",
    url: "/api/listings",
    payload: {
      ...powerBank,
      qq: undefined,
      wechat: " 123_abc ",
      category: "digital",
    },
  });
  assert.equal(wechatOnly.statusCode, 201);
  assert.equal(wechatOnly.json().qq, undefined);
  assert.equal(wechatOnly.json().wechat, "123_abc");
  assert.equal(wechatOnly.json().category, "digital");

  const feed = await app.inject({ method: "GET", url: "/api/listings" });
  assert.equal(feed.json().items[0].category, "digital");
  assert.equal(feed.json().items[0].wechat, undefined);
});

test("编辑可更新分类和联系方式，不能清空全部联系方式", async (t) => {
  const app = await buildApp({ databasePath: ":memory:" });
  t.after(() => app.close());

  const created = await app.inject({
    method: "POST",
    url: "/api/listings",
    payload: powerBank,
  });
  const id = created.json().id;
  const owner = ownerCookie(created);

  const edited = await app.inject({
    method: "PATCH",
    url: `/api/listings/${id}`,
    headers: { cookie: owner },
    payload: { category: "life", wechat: "校园微信.2", phone: "13800138000" },
  });
  assert.equal(edited.statusCode, 200);
  assert.equal(edited.json().category, "life");
  assert.equal(edited.json().qq, "00000000");
  assert.equal(edited.json().wechat, "校园微信.2");
  assert.equal(edited.json().phone, "13800138000");

  const cleared = await app.inject({
    method: "PATCH",
    url: `/api/listings/${id}`,
    headers: { cookie: owner },
    payload: { qq: "", wechat: "", phone: "" },
  });
  assert.equal(cleared.statusCode, 400);

  const clearedWechat = await app.inject({
    method: "PATCH",
    url: `/api/listings/${id}`,
    headers: { cookie: owner },
    payload: { wechat: "" },
  });
  assert.equal(clearedWechat.statusCode, 200);
  assert.equal(clearedWechat.json().wechat, undefined);

  const stillThere = await app.inject({
    method: "GET",
    url: `/api/listings/${id}`,
  });
  assert.equal(stillThere.json().qq, "00000000");
});

test("旧数据库补列后仍能读取旧帖，并可为旧帖补充新字段", async (t) => {
  const directory = mkdtempSync(join(tmpdir(), "hust-market-"));
  const databasePath = join(directory, "market.sqlite");

  const legacy = new DatabaseSync(databasePath);
  legacy.exec(`
    CREATE TABLE owners (
      id TEXT PRIMARY KEY,
      token_hash TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL
    );
    CREATE TABLE listings (
      id TEXT PRIMARY KEY,
      owner_id TEXT NOT NULL REFERENCES owners(id),
      kind TEXT NOT NULL CHECK (kind IN ('sell', 'want')),
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      source_text TEXT NOT NULL
      ,area TEXT
      ,price_mode TEXT NOT NULL CHECK (price_mode IN ('amount', 'offer', 'unspecified'))
      ,amount_fen INTEGER
      ,qq TEXT NOT NULL
      ,status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed'))
      ,created_at TEXT NOT NULL
      ,updated_at TEXT NOT NULL
    );
    INSERT INTO owners VALUES ('owner-1', 'hash-1', '2026-12-01T00:00:00.000Z');
    INSERT INTO listings VALUES (
      'legacy-1', 'owner-1', 'sell', '旧帖子', '旧描述', '旧原话', NULL, 'unspecified', NULL, '00000000', 'open', '2026-12-01T00:00:00.000Z', '2026-12-01T00:00:00.000Z'
    );
  `);
  legacy.close();

  const app = await buildApp({ databasePath });
  t.after(() => app.close());
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const legacyRow = await app.inject({ method: "GET", url: "/api/listings/legacy-1" });
  assert.equal(legacyRow.statusCode, 200);
  assert.equal(legacyRow.json().title, "旧帖子");
  assert.equal(legacyRow.json().qq, "00000000");
  assert.equal(legacyRow.json().category, undefined);

  const edited = await app.inject({
    method: "PATCH",
    url: "/api/listings/legacy-1",
    payload: { qq: "12345678" },
  });
  assert.equal(edited.statusCode, 401);
});
