import assert from "node:assert/strict";
import { createServer, type Server } from "node:http";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

import { buildApp } from "../src/app.js";
import { ChatDraftModel, parseDraftResult } from "../src/drafts.js";
import type { DraftResult } from "../src/types.js";

const racket: DraftResult = {
  kind: "sell",
  title: "网球拍",
  description: "260g，带价来",
  area: null,
  price: { mode: "offer", amountFen: null },
};

function mockModel(t: { after: (run: () => Promise<void>) => void }, handler: Parameters<typeof createServer>[0]) {
  const server = createServer(handler);
  t.after(() => new Promise<void>((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  }));
  return new Promise<{ endpoint: string; server: Server }>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      assert.ok(address && typeof address !== "string");
      resolve({ endpoint: `http://127.0.0.1:${address.port}/v1/chat/completions`, server });
    });
  });
}

test("未配置模型时草稿返回可手动编辑的 503", async (t) => {
  const app = await buildApp({ databasePath: ":memory:" });
  t.after(() => app.close());
  const response = await app.inject({
    method: "POST",
    url: "/api/drafts",
    payload: { kind: "sell", sourceText: "260g 的网球拍，带价来", imageIds: [] },
  });
  assert.equal(response.statusCode, 503);
  assert.deepEqual(response.json(), {
    error: { code: "MODEL_UNAVAILABLE", message: "暂时无法生成草稿，可以手动填写" },
  });
});

test("模型保留重量和报价方式，同一张封面可按所选类型生成草稿", async (t) => {
  let authorization: string | undefined;
  const imageRequests: { prompt: unknown; imageBody: string }[] = [];
  const textbook: DraftResult = {
    kind: "sell",
    title: "操作系统",
    description: "教材封面标有操作系统",
    area: null,
    price: { mode: "unspecified", amountFen: null },
  };
  const { endpoint } = await mockModel(t, async (request, response) => {
    authorization = request.headers.authorization;
    const chunks: Buffer[] = [];
    for await (const chunk of request) chunks.push(Buffer.from(chunk));
    const body = JSON.parse(Buffer.concat(chunks).toString()) as {
      model: string;
      messages: { content: unknown }[];
    };
    const content = body.messages[1]!.content as { type: string; text?: string; image_url?: { url: string } }[];
    const imageBody = content.find((part) => part.type === "image_url")?.image_url?.url;
    if (imageBody) imageRequests.push({ prompt: body.messages[0]!.content, imageBody });
    response.setHeader("content-type", "application/json");
    response.end(JSON.stringify({
      choices: [{ message: { content: JSON.stringify(imageBody ? textbook : racket) } }],
    }));
  });
  const app = await buildApp({
    databasePath: ":memory:",
    draftModel: new ChatDraftModel({ endpoint, model: "test-model", apiKey: "test-key" }),
  });
  t.after(() => app.close());

  const textDraft = await app.inject({
    method: "POST",
    url: "/api/drafts",
    payload: { kind: "sell", sourceText: "260g 的网球拍，带价来", imageIds: [] },
  });
  assert.equal(textDraft.statusCode, 200);
  assert.deepEqual(textDraft.json(), racket);
  assert.equal(authorization, "Bearer test-key");

  const directory = mkdtempSync(join(tmpdir(), "hust-market-drafts-"));
  const imageApp = await buildApp({
    dataDir: directory,
    draftModel: new ChatDraftModel({ endpoint, model: "test-model" }),
  });
  t.after(async () => {
    await imageApp.close();
    rmSync(directory, { recursive: true, force: true });
  });
  const png = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    Buffer.from("test cover"),
  ]);
  const uploaded = await imageApp.inject({
    method: "POST",
    url: "/api/uploads",
    headers: { "content-type": "multipart/form-data; boundary=----draft-boundary" },
    payload: Buffer.concat([
      Buffer.from('------draft-boundary\r\nContent-Disposition: form-data; name="file"; filename="cover.png"\r\nContent-Type: application/octet-stream\r\n\r\n'),
      png,
      Buffer.from("\r\n------draft-boundary--\r\n"),
    ]),
  });
  assert.equal(uploaded.statusCode, 201);
  const image = uploaded.json();
  const cookie = (uploaded.headers["set-cookie"] as string).split(";", 1)[0];
  for (const kind of ["sell", "want"] as const) {
    const imageDraft = await imageApp.inject({
      method: "POST",
      url: "/api/drafts",
      headers: { cookie },
      payload: { kind, sourceText: "", imageIds: [image.id] },
    });
    assert.equal(imageDraft.statusCode, 200, `${kind}: ${imageDraft.body}`);
    assert.deepEqual(imageDraft.json(), { ...textbook, kind });
  }
  const dataUrl = `data:image/png;base64,${png.toString("base64")}`;
  assert.deepEqual(imageRequests.map((request) => request.imageBody), [dataUrl, dataUrl]);
  assert.match(String(imageRequests[0]!.prompt), /出售.*sell/);
  assert.match(String(imageRequests[1]!.prompt), /求购.*want/);

  const foreignImage = await imageApp.inject({
    method: "POST",
    url: "/api/drafts",
    payload: { kind: "sell", sourceText: "出这本教材", imageIds: [image.id] },
  });
  assert.equal(foreignImage.statusCode, 400);
  assert.equal(foreignImage.json().error.field, "imageIds");
});

test("模型超时、无效输出或非法 JSON 返回统一 503", async (t) => {
  const { endpoint } = await mockModel(t, async (_request, response) => {
    response.end(JSON.stringify({ choices: [{ message: { content: "not json" } }] }));
  });
  const app = await buildApp({
    databasePath: ":memory:",
    draftModel: new ChatDraftModel({ endpoint, model: "test-model" }),
  });
  t.after(() => app.close());
  const response = await app.inject({
    method: "POST",
    url: "/api/drafts",
    payload: { kind: "sell", sourceText: "出吉他", imageIds: [] },
  });
  assert.equal(response.statusCode, 503);
  assert.equal(response.json().error.code, "MODEL_UNAVAILABLE");

  const timeout = new ChatDraftModel({
    endpoint,
    model: "test-model",
    timeoutMs: 20,
    fetch: async () => {
      await new Promise((resolve) => setTimeout(resolve, 50));
      return new Response(JSON.stringify({ choices: [{ message: { content: "{}" } }] }));
    },
  });
  await assert.rejects(
    () => timeout.generate({ kind: "sell", sourceText: "出吉他", imageIds: [] }, []),
    { code: "MODEL_UNAVAILABLE" },
  );

  assert.deepEqual(parseDraftResult('```json\n{"title":"吉他","description":"出吉他","area":null,"price":{"mode":"unspecified","amountFen":null}}\n```', "sell"), {
    kind: "sell",
    title: "吉他",
    description: "出吉他",
    area: null,
    price: { mode: "unspecified", amountFen: null },
  });
  assert.throws(() => parseDraftResult(JSON.stringify({
    ...racket,
    price: { mode: "amount", amountFen: -1 },
  }), "sell"), {
    code: "MODEL_UNAVAILABLE",
  });
});
