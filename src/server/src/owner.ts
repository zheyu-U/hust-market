import { createHash, randomBytes, randomUUID } from "node:crypto";
import type { FastifyReply, FastifyRequest } from "fastify";

import type { MarketDatabase } from "./database.js";

const OWNER_COOKIE = "market_owner";
const OWNER_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export class OwnerService {
  constructor(
    private readonly db: MarketDatabase,
    private readonly secureCookies: boolean,
  ) {}

  current(request: FastifyRequest): string | null {
    const token = request.cookies[OWNER_COOKIE];
    if (!token || token.length > 200) return null;
    return this.db.findOwnerId(hashToken(token));
  }

  ensure(request: FastifyRequest, reply: FastifyReply): string {
    const existing = this.current(request);
    if (existing) return existing;

    const token = randomBytes(32).toString("base64url");
    const ownerId = randomUUID();
    this.db.createOwner(ownerId, hashToken(token));
    reply.setCookie(OWNER_COOKIE, token, {
      path: "/",
      httpOnly: true,
      sameSite: "lax",
      secure: this.secureCookies,
      maxAge: OWNER_COOKIE_MAX_AGE,
    });
    return ownerId;
  }
}
