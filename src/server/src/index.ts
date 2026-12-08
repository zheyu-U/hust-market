import { resolve } from "node:path";

import { buildApp } from "./app.js";

const host = process.env.MARKET_HOST ?? "127.0.0.1";
const port = Number(process.env.MARKET_PORT ?? 3000);
const dataDir = resolve(process.env.MARKET_DATA_DIR ?? "data");
const secureCookies = process.env.MARKET_SECURE_COOKIES === "true";
const webDir = resolve(process.env.MARKET_WEB_DIR ?? "src/web/dist");

const app = await buildApp({ dataDir, secureCookies, logger: true, webDir });

try {
  await app.listen({ host, port });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}
