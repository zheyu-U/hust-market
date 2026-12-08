import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

import { buildApp } from "../src/app.js";
import { MAX_IMAGE_BYTES } from "../src/images.js";

const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  Buffer.from("test image"),
]);

function multipart(data: Buffer, filename = "cover.png") {
  const boundary = "----market-test-boundary";
  return {
    payload: Buffer.concat([
      Buffer.from(
        `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="${filename}"\r\nContent-Type: application/octet-stream\r\n\r\n`,
      ),
      data,
      Buffer.from(`\r\n--${boundary}--\r\n`),
    ]),
    headers: { "content-type": `multipart/form-data; boundary=${boundary}` },
  };
}

function ownerCookie(response: { headers: Record<string, string | string[] | undefined> }): string {
  const cookie = response.headers["set-cookie"];
  assert.ok(typeof cookie === "string");
  return cookie.split(";", 1)[0]!;
}

test("上传、读取并发布自己的图片，其他浏览器不能引用", async (t) => {
  const directory = mkdtempSync(join(tmpdir(), "hust-market-images-"));
  const app = await buildApp({ dataDir: directory });
  t.after(async () => {
    await app.close();
    rmSync(directory, { recursive: true, force: true });
  });

  const uploaded = await app.inject({
    method: "POST",
    url: "/api/uploads",
    ...multipart(png),
  });
  assert.equal(uploaded.statusCode, 201, uploaded.body);
  assert.match(uploaded.headers["set-cookie"] as string, /HttpOnly/);
  const image = uploaded.json();
  const cookie = ownerCookie(uploaded);

  const read = await app.inject({ method: "GET", url: image.url });
  assert.equal(read.statusCode, 200);
  assert.equal(read.headers["content-type"], "image/png");
  assert.deepEqual(read.rawPayload, png);

  const created = await app.inject({
    method: "POST",
    url: "/api/listings",
    headers: { cookie },
    payload: {
      kind: "sell",
      title: "带封面的教材",
      description: "教材封面",
      sourceText: "出教材",
      area: "韵苑",
      price: { mode: "unspecified", amountFen: null },
      imageIds: [image.id],
      qq: "12345678",
    },
  });
  assert.equal(created.statusCode, 201);
  assert.deepEqual(created.json().images, [image]);
  assert.equal(created.json().coverUrl, image.url);

  const other = await app.inject({
    method: "POST",
    url: "/api/listings",
    payload: {
      kind: "sell",
      title: "不能使用别人的图片",
      description: "",
      sourceText: "",
      area: null,
      price: { mode: "unspecified", amountFen: null },
      imageIds: [image.id],
      qq: "12345678",
    },
  });
  assert.equal(other.statusCode, 400);
  assert.equal(other.json().error.field, "imageIds");
});

test("拒绝伪造图片、超限文件和不存在的图片", async (t) => {
  const app = await buildApp({ databasePath: ":memory:" });
  t.after(() => app.close());

  const fake = await app.inject({
    method: "POST",
    url: "/api/uploads",
    ...multipart(Buffer.from("not an image")),
  });
  assert.equal(fake.statusCode, 415);
  assert.equal(fake.json().error.code, "UNSUPPORTED_IMAGE");

  const tooLarge = await app.inject({
    method: "POST",
    url: "/api/uploads",
    ...multipart(Buffer.alloc(MAX_IMAGE_BYTES + 1, 1)),
  });
  assert.equal(tooLarge.statusCode, 413);
  assert.equal(tooLarge.json().error.code, "IMAGE_TOO_LARGE");

  const missing = await app.inject({ method: "GET", url: "/api/images/missing" });
  assert.equal(missing.statusCode, 404);
  assert.equal(missing.json().error.code, "IMAGE_NOT_FOUND");
});

test("拒绝错误上传类型、额外字段和多文件", async (t) => {
  const app = await buildApp({ databasePath: ":memory:" });
  t.after(() => app.close());

  const wrongType = await app.inject({
    method: "POST",
    url: "/api/uploads",
    headers: { "content-type": "application/json" },
    payload: {},
  });
  assert.equal(wrongType.statusCode, 400);
  assert.equal(wrongType.json().error.code, "INVALID_INPUT");

  const field = multipart(png);
  field.payload = Buffer.concat([
    Buffer.from("------market-test-boundary\r\nContent-Disposition: form-data; name=\"note\"\r\n\r\nextra\r\n"),
    field.payload,
  ]);
  const extraField = await app.inject({ method: "POST", url: "/api/uploads", ...field });
  assert.equal(extraField.statusCode, 400);
  assert.equal(extraField.json().error.code, "INVALID_INPUT");

  const files = multipart(png);
  const firstEnd = files.payload.indexOf(Buffer.from("\r\n------market-test-boundary--\r\n"));
  const secondFile = files.payload.subarray(0, firstEnd + 2);
  files.payload = Buffer.concat([
    files.payload.subarray(0, firstEnd + 2),
    secondFile,
    files.payload.subarray(firstEnd + 2),
  ]);
  const multiple = await app.inject({ method: "POST", url: "/api/uploads", ...files });
  assert.equal(multiple.statusCode, 400);
  assert.equal(multiple.json().error.field, "file");
});

test("服务重启后已上传图片仍可读取", async (t) => {
  const directory = mkdtempSync(join(tmpdir(), "hust-market-images-"));
  const first = await buildApp({ dataDir: directory });
  const uploaded = await first.inject({
    method: "POST",
    url: "/api/uploads",
    ...multipart(png),
  });
  const url = uploaded.json().url;
  await first.close();

  const second = await buildApp({ dataDir: directory });
  const read = await second.inject({ method: "GET", url });
  assert.equal(read.statusCode, 200);
  assert.deepEqual(read.rawPayload, png);
  await second.close();
  t.after(() => rmSync(directory, { recursive: true, force: true }));
});
