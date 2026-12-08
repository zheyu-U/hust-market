import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

import { buildApp } from "../src/app.js";

function makeWebDir(): string {
  const directory = mkdtempSync(join(tmpdir(), "hust-market-web-"));
  mkdirSync(join(directory, "assets"));
  writeFileSync(join(directory, "index.html"), "<!doctype html><title>market</title>");
  writeFileSync(join(directory, "assets", "app.js"), "console.log('ok')");
  return directory;
}

test("构建产物存在时提供静态文件，前端路由回退到 index.html", async (t) => {
  const webDir = makeWebDir();
  const app = await buildApp({ databasePath: ":memory:", webDir });
  t.after(() => {
    app.close();
    rmSync(webDir, { recursive: true, force: true });
  });

  const asset = await app.inject({ method: "GET", url: "/assets/app.js" });
  assert.equal(asset.statusCode, 200);
  assert.match(asset.headers["content-type"] as string, /javascript/);

  for (const path of ["/", "/market", "/listings/demo-powerbank", "/me/listings"]) {
    const page = await app.inject({ method: "GET", url: path });
    assert.equal(page.statusCode, 200, path);
    assert.match(page.headers["content-type"] as string, /text\/html/);
    assert.match(page.body, /<title>market<\/title>/);
  }

  const missingApi = await app.inject({ method: "GET", url: "/api/unknown" });
  assert.equal(missingApi.statusCode, 404);
  assert.equal(missingApi.json().error.code, "NOT_FOUND");

  const missingPost = await app.inject({
    method: "POST",
    url: "/market",
    payload: {},
  });
  assert.equal(missingPost.statusCode, 404);
  assert.equal(missingPost.json().error.code, "NOT_FOUND");
});

test("没有构建产物时接口照常工作，页面请求返回 404", async (t) => {
  const app = await buildApp({
    databasePath: ":memory:",
    webDir: join(tmpdir(), "hust-market-missing-web"),
  });
  t.after(() => app.close());

  const page = await app.inject({ method: "GET", url: "/market" });
  assert.equal(page.statusCode, 404);
  const feed = await app.inject({ method: "GET", url: "/api/listings" });
  assert.equal(feed.statusCode, 200);
});
