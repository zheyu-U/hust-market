import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";

import { ApiError, invalidInput, notFound } from "./errors.js";
import type {
  CreateListingInput,
  ListingCategory,
  UpdateListingInput,
  PageQuery,
  Image,
  Kind,
  ListingDetail,
  ListingPage,
  ListingQuery,
  ListingSummary,
  Price,
  Status,
} from "./types.js";

interface ListingRow {
  id: string;
  owner_id: string;
  kind: Kind;
  category: ListingCategory | null;
  title: string;
  description: string;
  source_text: string;
  area: string | null;
  price_mode: Price["mode"];
  amount_fen: number | null;
  qq: string | null;
  wechat: string | null;
  phone: string | null;
  status: Status;
  created_at: string;
  updated_at: string;
}

interface SummaryRow extends ListingRow {
  cover_image_id: string | null;
}

function priceOf(row: ListingRow): Price {
  if (row.price_mode === "amount" && row.amount_fen !== null) {
    return { mode: "amount", amountFen: row.amount_fen };
  }
  return {
    mode: row.price_mode === "offer" ? "offer" : "unspecified",
    amountFen: null,
  };
}

function summaryOf(row: SummaryRow): ListingSummary {
  return {
    id: row.id,
    kind: row.kind,
    category: row.category ?? undefined,
    title: row.title,
    price: priceOf(row),
    area: row.area,
    status: row.status,
    coverUrl: row.cover_image_id ? `/api/images/${row.cover_image_id}` : null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, "\\$&");
}

function sqliteOffset(offset: number): number {
  return Math.min(offset, Number.MAX_SAFE_INTEGER);
}

function normalizeContacts(input: {
  qq?: string | null;
  wechat?: string | null;
  phone?: string | null;
}): { qq: string | null; wechat: string | null; phone: string | null } {
  const blank = (value: string | null | undefined): string | null => {
    const trimmed = value?.trim();
    return trimmed ? trimmed : null;
  };
  return {
    qq: blank(input.qq),
    wechat: blank(input.wechat),
    phone: blank(input.phone),
  };
}

export class MarketDatabase {
  private readonly db: DatabaseSync;

  constructor(filename: string) {
    if (filename !== ":memory:") {
      mkdirSync(dirname(filename), { recursive: true });
    }
    this.db = new DatabaseSync(filename);
    this.db.exec("PRAGMA foreign_keys = ON");
    this.db.exec("PRAGMA busy_timeout = 5000");
    if (filename !== ":memory:") {
      this.db.exec("PRAGMA journal_mode = WAL");
    }
    this.migrate();
  }

  private migrate(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS owners (
        id TEXT PRIMARY KEY,
        token_hash TEXT NOT NULL UNIQUE,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS images (
        id TEXT PRIMARY KEY,
        owner_id TEXT NOT NULL REFERENCES owners(id),
        file_name TEXT NOT NULL,
        mime_type TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS listings (
        id TEXT PRIMARY KEY,
        owner_id TEXT NOT NULL REFERENCES owners(id),
        kind TEXT NOT NULL CHECK (kind IN ('sell', 'want')),
        category TEXT CHECK (category IN ('life', 'study', 'sports', 'transport', 'digital', 'other') OR category IS NULL),
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        source_text TEXT NOT NULL,
        area TEXT,
        price_mode TEXT NOT NULL CHECK (price_mode IN ('amount', 'offer', 'unspecified')),
        amount_fen INTEGER,
        qq TEXT,
        wechat TEXT,
        phone TEXT,
        status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS listing_images (
        listing_id TEXT NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
        image_id TEXT NOT NULL REFERENCES images(id),
        position INTEGER NOT NULL,
        PRIMARY KEY (listing_id, image_id)
      );

      CREATE INDEX IF NOT EXISTS listings_open_feed
        ON listings(kind, status, created_at DESC, id DESC);
      CREATE INDEX IF NOT EXISTS listings_open_by_date
        ON listings(created_at DESC, id DESC) WHERE status = 'open';
      CREATE INDEX IF NOT EXISTS listings_owner
        ON listings(owner_id, created_at DESC, id DESC);
    `);
    const columns = new Set(
      (this.db.prepare("PRAGMA table_info(listings)").all() as { name: string }[]).map(
        (column) => column.name,
      ),
    );
    for (const column of ["category", "wechat", "phone"] as const) {
      if (!columns.has(column)) {
        this.db.exec(`ALTER TABLE listings ADD COLUMN ${column} TEXT`);
      }
    }
  }

  close(): void {
    this.db.close();
  }

  createOwner(id: string, tokenHash: string): void {
    this.db
      .prepare("INSERT INTO owners (id, token_hash, created_at) VALUES (?, ?, ?)")
      .run(id, tokenHash, new Date().toISOString());
  }

  createImage(id: string, ownerId: string, fileName: string, mimeType: string): void {
    this.db
      .prepare(
        "INSERT INTO images (id, owner_id, file_name, mime_type, created_at) VALUES (?, ?, ?, ?, ?)",
      )
      .run(id, ownerId, fileName, mimeType, new Date().toISOString());
  }

  getImage(id: string): { fileName: string; mimeType: string } | null {
    const row = this.db
      .prepare("SELECT file_name, mime_type FROM images WHERE id = ?")
      .get(id) as { file_name: string; mime_type: string } | undefined;
    return row ? { fileName: row.file_name, mimeType: row.mime_type } : null;
  }

  ownedImages(ownerId: string, imageIds: string[]): { id: string; fileName: string; mimeType: string }[] {
    if (imageIds.length === 0) return [];
    const placeholders = imageIds.map(() => "?").join(", ");
    const rows = this.db
      .prepare(
        `SELECT id, file_name, mime_type FROM images WHERE owner_id = ? AND id IN (${placeholders})`,
      )
      .all(ownerId, ...imageIds) as unknown as { id: string; file_name: string; mime_type: string }[];
    if (rows.length !== imageIds.length) throw invalidInput("imageIds");
    const byId = new Map(rows.map((row) => [row.id, row]));
    return imageIds.map((id) => {
      const row = byId.get(id)!;
      return { id: row.id, fileName: row.file_name, mimeType: row.mime_type };
    });
  }

  findOwnerId(tokenHash: string): string | null {
    const row = this.db
      .prepare("SELECT id FROM owners WHERE token_hash = ?")
      .get(tokenHash) as { id: string } | undefined;
    return row?.id ?? null;
  }

  private ownedImageIds(ownerId: string, imageIds: string[]): string[] {
    if (imageIds.length === 0) return [];
    const placeholders = imageIds.map(() => "?").join(", ");
    const rows = this.db
      .prepare(
        `SELECT id FROM images WHERE owner_id = ? AND id IN (${placeholders})`,
      )
      .all(ownerId, ...imageIds) as unknown as { id: string }[];
    if (rows.length !== imageIds.length) {
      throw invalidInput("imageIds");
    }
    return imageIds;
  }

  createListing(ownerId: string, input: CreateListingInput): string {
    const imageIds = this.ownedImageIds(ownerId, input.imageIds);
    const id = randomUUID();
    const now = new Date().toISOString();
    const amountFen =
      input.price.mode === "amount" ? input.price.amountFen : null;
    const contacts = normalizeContacts(input);

    this.db.exec("BEGIN IMMEDIATE");
    try {
      this.db
        .prepare(
          `INSERT INTO listings (
            id, owner_id, kind, category, title, description, source_text, area,
            price_mode, amount_fen, qq, wechat, phone, status, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'open', ?, ?)`,
        )
        .run(
          id,
          ownerId,
          input.kind,
          input.category ?? null,
          input.title,
          input.description,
          input.sourceText,
          input.area,
          input.price.mode,
          amountFen,
          contacts.qq,
          contacts.wechat,
          contacts.phone,
          now,
          now,
        );
      const insertImage = this.db.prepare(
        "INSERT INTO listing_images (listing_id, image_id, position) VALUES (?, ?, ?)",
      );
      imageIds.forEach((imageId, position) => {
        insertImage.run(id, imageId, position);
      });
      this.db.exec("COMMIT");
    } catch (error) {
      this.db.exec("ROLLBACK");
      throw error;
    }
    return id;
  }

  listListings(query: ListingQuery): ListingPage {
    const conditions = ["status = 'open'"];
    const values: SQLInputValue[] = [];
    if (query.kind !== "all") {
      conditions.push("kind = ?");
      values.push(query.kind);
    }
    const keyword = query.q?.trim();
    if (keyword) {
      const pattern = `%${escapeLike(keyword)}%`;
      conditions.push(
        "(title LIKE ? ESCAPE '\\' OR description LIKE ? ESCAPE '\\' OR source_text LIKE ? ESCAPE '\\')",
      );
      values.push(pattern, pattern, pattern);
    }
    if (query.area?.trim()) {
      conditions.push("area = ? COLLATE NOCASE");
      values.push(query.area.trim());
    }
    if (query.beforeCreatedAt && query.beforeId) {
      conditions.push("(created_at, id) < (?, ?)");
      values.push(query.beforeCreatedAt, query.beforeId);
    }
    const where = conditions.join(" AND ");
    const count = this.db
      .prepare(`SELECT COUNT(*) AS total FROM listings WHERE ${where}`)
      .get(...values) as { total: number };
    const rows = this.db
      .prepare(
        `SELECT l.*,
          (SELECT li.image_id FROM listing_images li
           WHERE li.listing_id = l.id ORDER BY li.position LIMIT 1) AS cover_image_id
         FROM listings l
         WHERE ${where}
         ORDER BY l.created_at DESC, l.id DESC
         LIMIT ? OFFSET ?`,
      )
      .all(...values, query.limit, sqliteOffset(query.offset)) as unknown as SummaryRow[];
    return { items: rows.map(summaryOf), total: count.total };
  }

  listMyListings(ownerId: string | null, query: PageQuery): ListingPage {
    if (ownerId === null) return { items: [], total: 0 };
    const count = this.db
      .prepare("SELECT COUNT(*) AS total FROM listings WHERE owner_id = ?")
      .get(ownerId) as { total: number };
    const rows = this.db
      .prepare(
        `SELECT l.*,
          (SELECT li.image_id FROM listing_images li
           WHERE li.listing_id = l.id ORDER BY li.position LIMIT 1) AS cover_image_id
         FROM listings l
         WHERE owner_id = ?
         ORDER BY l.created_at DESC, l.id DESC
         LIMIT ? OFFSET ?`,
      )
      .all(ownerId, query.limit, sqliteOffset(query.offset)) as unknown as SummaryRow[];
    return { items: rows.map(summaryOf), total: count.total };
  }

  updateListing(
    id: string,
    ownerId: string | null,
    input: UpdateListingInput,
  ): ListingDetail {
    const current = this.db
      .prepare("SELECT * FROM listings WHERE id = ?")
      .get(id) as unknown as ListingRow | undefined;
    if (!current) throw notFound();
    if (ownerId === null) {
      throw new ApiError(401, "OWNER_REQUIRED", "请使用发布时的浏览器");
    }
    if (current.owner_id !== ownerId) {
      throw new ApiError(403, "FORBIDDEN", "当前浏览器没有管理权限");
    }
    if (current.status === "closed") {
      if (Object.keys(input).length === 1 && input.status === "closed") {
        return this.getListing(id, ownerId)!;
      }
      throw new ApiError(409, "LISTING_CLOSED", "帖子已结束");
    }

    const imageIds = input.imageIds
      ? this.ownedImageIds(ownerId, input.imageIds)
      : null;
    const now = new Date().toISOString();
    const contacts = normalizeContacts({
      qq: input.qq === undefined ? current.qq : input.qq,
      wechat: input.wechat === undefined ? current.wechat : input.wechat,
      phone: input.phone === undefined ? current.phone : input.phone,
    });
    if (!contacts.qq && !contacts.wechat && !contacts.phone) {
      throw invalidInput("qq");
    }
    const next = {
      category: input.category === undefined ? current.category : input.category,
      title: input.title ?? current.title,
      description: input.description ?? current.description,
      sourceText: input.sourceText ?? current.source_text,
      area: input.area === undefined ? current.area : input.area,
      priceMode: input.price?.mode ?? current.price_mode,
      amountFen: input.price
        ? input.price.mode === "amount"
          ? input.price.amountFen
          : null
        : current.amount_fen,
      status: input.status ?? current.status,
    };

    this.db.exec("BEGIN IMMEDIATE");
    try {
      this.db
        .prepare(
          `UPDATE listings SET title = ?, description = ?, source_text = ?,
           area = ?, price_mode = ?, amount_fen = ?, category = ?, qq = ?, wechat = ?, phone = ?,
           status = ?, updated_at = ?
           WHERE id = ?`,
        )
        .run(
          next.title,
          next.description,
          next.sourceText,
          next.area,
          next.priceMode,
          next.amountFen,
          next.category ?? null,
          contacts.qq,
          contacts.wechat,
          contacts.phone,
          next.status,
          now,
          id,
        );
      if (imageIds) {
        this.db.prepare("DELETE FROM listing_images WHERE listing_id = ?").run(id);
        const insertImage = this.db.prepare(
          "INSERT INTO listing_images (listing_id, image_id, position) VALUES (?, ?, ?)",
        );
        imageIds.forEach((imageId, position) => insertImage.run(id, imageId, position));
      }
      this.db.exec("COMMIT");
    } catch (error) {
      this.db.exec("ROLLBACK");
      throw error;
    }
    return this.getListing(id, ownerId)!;
  }

  getListing(id: string, ownerId: string | null): ListingDetail | null {
    const row = this.db
      .prepare(
        `SELECT l.*,
          (SELECT li.image_id FROM listing_images li
           WHERE li.listing_id = l.id ORDER BY li.position LIMIT 1) AS cover_image_id
         FROM listings l WHERE l.id = ?`,
      )
      .get(id) as unknown as SummaryRow | undefined;
    if (!row) return null;
    const imageRows = this.db
      .prepare(
        `SELECT i.id FROM images i
         JOIN listing_images li ON li.image_id = i.id
         WHERE li.listing_id = ? ORDER BY li.position`,
      )
      .all(id) as unknown as { id: string }[];
    const images: Image[] = imageRows.map((image) => ({
      id: image.id,
      url: `/api/images/${image.id}`,
    }));
    return {
      ...summaryOf(row),
      description: row.description,
      sourceText: row.source_text,
      images,
      qq: row.qq ?? undefined,
      wechat: row.wechat ?? undefined,
      phone: row.phone ?? undefined,
      canEdit: ownerId !== null && ownerId === row.owner_id,
    };
  }
}
