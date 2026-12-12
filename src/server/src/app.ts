import { existsSync } from "node:fs";
import { join } from "node:path";

import cookie from "@fastify/cookie";
import multipart from "@fastify/multipart";
import fastifyStatic from "@fastify/static";
import Fastify, { type FastifyError, type FastifyInstance } from "fastify";

import { ChatDraftModel } from "./drafts.js";
import { MarketDatabase } from "./database.js";
import { ApiError, invalidInput, modelUnavailable } from "./errors.js";
import { ImageStore, MAX_IMAGE_BYTES } from "./images.js";
import { OwnerService } from "./owner.js";
import {
  createListingSchema,
  draftInputSchema,
  idParamsSchema,
  listQuerySchema,
  pageQuerySchema,
  updateListingSchema,
} from "./schemas.js";
import type {
  CreateListingInput,
  DraftInput,
  ListingQuery,
  PageQuery,
  UpdateListingInput,
} from "./types.js";

function invalidMultipart(error: unknown): ApiError {
  const code = (error as { code?: string }).code;
  return code === "FST_FILES_LIMIT" ||
    code === "FST_FIELDS_LIMIT" ||
    code === "ERR_STREAM_PREMATURE_CLOSE"
    ? invalidInput("file")
    : error as ApiError;
}

export interface BuildAppOptions {
  dataDir?: string;
  databasePath?: string;
  secureCookies?: boolean;
  logger?: boolean;
  draftModel?: ChatDraftModel;
  webDir?: string;
}

export async function buildApp(options: BuildAppOptions = {}): Promise<FastifyInstance> {
  const app = Fastify({ logger: options.logger ?? false });
  const databasePath =
    options.databasePath ??
    join(options.dataDir ?? join(process.cwd(), "data"), "market.sqlite");
  const dataDir = options.dataDir ?? join(process.cwd(), "data");
  const db = new MarketDatabase(databasePath);
  const owners = new OwnerService(db, options.secureCookies ?? false);
  const images = new ImageStore(dataDir, db);
  const drafts = options.draftModel ?? new ChatDraftModel({
    endpoint: process.env.MARKET_MODEL_ENDPOINT,
    model: process.env.MARKET_MODEL_NAME,
    apiKey: process.env.MARKET_MODEL_API_KEY,
    timeoutMs: process.env.MARKET_MODEL_TIMEOUT_MS
      ? Number(process.env.MARKET_MODEL_TIMEOUT_MS)
      : undefined,
  });

  app.register(cookie);
  app.register(multipart, {
    limits: { fileSize: MAX_IMAGE_BYTES, files: 1, fields: 0 },
  });
  const webDir = options.webDir;
  const indexHtml = webDir ? join(webDir, "index.html") : undefined;
  if (webDir && indexHtml && existsSync(indexHtml)) {
    await app.register(fastifyStatic, {
      root: webDir,
      index: false,
      wildcard: false,
      decorateReply: true,
    });
  }
  app.addHook("onClose", async () => {
    db.close();
  });

  app.post<{ Body: CreateListingInput }>(
    "/api/listings",
    { schema: { body: createListingSchema } },
    async (request, reply) => {
      if (!request.body.qq && !request.body.wechat?.trim() && !request.body.phone) {
        throw invalidInput("qq");
      }
      const ownerId = owners.ensure(request, reply);
      const id = db.createListing(ownerId, request.body);
      const listing = db.getListing(id, ownerId);
      return reply.code(201).send(listing);
    },
  );

  app.get<{ Querystring: ListingQuery }>(
    "/api/listings",
    { schema: { querystring: listQuerySchema } },
    async ({ query }) => {
      if (query.beforeCreatedAt && !query.beforeId) throw invalidInput("beforeId");
      if (query.beforeId && !query.beforeCreatedAt) throw invalidInput("beforeCreatedAt");
      return db.listListings(query);
    },
  );

  app.get<{ Params: { id: string } }>(
    "/api/listings/:id",
    { schema: { params: idParamsSchema } },
    async (request, reply) => {
      const listing = db.getListing(request.params.id, owners.current(request));
      if (!listing) {
        return reply.code(404).send({
          error: { code: "NOT_FOUND", message: "找不到该帖子" },
        });
      }
      return reply.header("Cache-Control", "private, no-store").send(listing);
    },
  );

  app.post("/api/uploads", async (request, reply) => {
    let data: Buffer | undefined;
    try {
      for await (const part of request.parts()) {
        if (part.type !== "file" || part.fieldname !== "file" || data) {
          if ("file" in part) part.file?.resume();
          throw invalidInput("file");
        }
        data = await part.toBuffer();
      }
    } catch (error) {
      if ((error as { code?: string }).code === "FST_REQ_FILE_TOO_LARGE") {
        throw new ApiError(413, "IMAGE_TOO_LARGE", "单张图片最大 5 MiB");
      }
      throw invalidMultipart(error);
    }
    if (!data) throw new ApiError(400, "INVALID_INPUT", "请选择一张图片", "file");
    const ownerId = owners.ensure(request, reply);
    return reply.code(201).send(await images.save(ownerId, data));
  });

  app.post<{ Body: DraftInput }>(
    "/api/drafts",
    { schema: { body: draftInputSchema } },
    async (request) => {
      const ownerId = owners.current(request);
      const imageIds = request.body.imageIds;
      const owned = ownerId && imageIds.length
        ? db.ownedImages(ownerId, imageIds)
        : [];
      if (imageIds.length && (!ownerId || owned.length !== imageIds.length)) {
        throw invalidInput("imageIds");
      }
      const imageInputs: { data: Buffer; mimeType: string }[] = [];
      for (const image of owned) {
        imageInputs.push(await images.read(image.id));
      }
      try {
        return await drafts.generate(request.body, imageInputs);
      } catch (error) {
        if (error instanceof ApiError) throw error;
        throw modelUnavailable();
      }
    },
  );

  app.get<{ Params: { id: string } }>(
    "/api/images/:id",
    { schema: { params: idParamsSchema } },
    async (request, reply) => {
      const image = await images.read(request.params.id);
      return reply
        .header("Cache-Control", "public, max-age=31536000, immutable")
        .header("X-Content-Type-Options", "nosniff")
        .type(image.mimeType)
        .send(image.data);
    },
  );

  app.get<{ Querystring: PageQuery }>(
    "/api/me/listings",
    { schema: { querystring: pageQuerySchema } },
    async (request, reply) => {
      return reply
        .header("Cache-Control", "private, no-store")
        .send(db.listMyListings(owners.current(request), request.query));
    },
  );

  app.patch<{
    Params: { id: string };
    Body: UpdateListingInput;
  }>(
    "/api/listings/:id",
    { schema: { params: idParamsSchema, body: updateListingSchema } },
    async (request, reply) => {
      return reply
        .header("Cache-Control", "private, no-store")
        .send(db.updateListing(request.params.id, owners.current(request), request.body));
    },
  );

  app.setErrorHandler((error: FastifyError, request, reply) => {
    if (error instanceof ApiError) {
      return reply.code(error.statusCode).send({
        error: {
          code: error.code,
          message: error.message,
          ...(error.field ? { field: error.field } : {}),
        },
      });
    }
    if (
      error.validation ||
      (error.statusCode !== undefined && error.statusCode >= 400 && error.statusCode < 500)
    ) {
      return reply.code(400).send({
        error: { code: "INVALID_INPUT", message: "请检查输入内容" },
      });
    }
    request.log.error(error);
    return reply.code(500).send({
      error: { code: "INTERNAL_ERROR", message: "服务暂时不可用" },
    });
  });

  if (indexHtml && existsSync(indexHtml)) {
    app.get("/*", (request, reply) => {
      if (request.url.startsWith("/api/")) {
        return reply.code(404).send({
          error: { code: "NOT_FOUND", message: "找不到该接口" },
        });
      }
      return reply
        .header("Cache-Control", "no-cache")
        .type("text/html")
        .sendFile("index.html");
    });
  }

  app.setNotFoundHandler((_request, reply) => {
    return reply.code(404).send({
      error: { code: "NOT_FOUND", message: "找不到该接口" },
    });
  });

  return app;
}
