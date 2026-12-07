import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";

import { ApiError } from "./errors.js";
import type { MarketDatabase } from "./database.js";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

interface ImageFormat {
  extension: string;
  mimeType: "image/jpeg" | "image/png" | "image/webp";
}

export function imageFormat(data: Buffer): ImageFormat | null {
  if (
    data.length >= 3 &&
    data[0] === 0xff &&
    data[1] === 0xd8 &&
    data[2] === 0xff
  ) {
    return { extension: "jpg", mimeType: "image/jpeg" };
  }
  if (
    data.length >= 8 &&
    data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  ) {
    return { extension: "png", mimeType: "image/png" };
  }
  if (
    data.length >= 12 &&
    data.toString("ascii", 0, 4) === "RIFF" &&
    data.toString("ascii", 8, 12) === "WEBP"
  ) {
    return { extension: "webp", mimeType: "image/webp" };
  }
  return null;
}

export class ImageStore {
  private readonly directory: string;

  constructor(dataDir: string, private readonly db: MarketDatabase) {
    this.directory = join(dataDir, "images");
  }

  async save(ownerId: string, data: Buffer): Promise<{ id: string; url: string }> {
    const format = imageFormat(data);
    if (!format) {
      throw new ApiError(415, "UNSUPPORTED_IMAGE", "请使用 JPEG、PNG 或 WebP 图片");
    }
    const id = randomUUID();
    const fileName = `${id}.${format.extension}`;
    await mkdir(this.directory, { recursive: true });
    await writeFile(join(this.directory, fileName), data, { flag: "wx" });
    try {
      this.db.createImage(id, ownerId, fileName, format.mimeType);
    } catch (error) {
      const { unlink } = await import("node:fs/promises");
      await unlink(join(this.directory, fileName)).catch(() => {});
      throw error;
    }
    return { id, url: `/api/images/${id}` };
  }

  async read(id: string): Promise<{ data: Buffer; mimeType: string }> {
    const image = this.db.getImage(id);
    if (!image) throw new ApiError(404, "IMAGE_NOT_FOUND", "找不到该图片");
    try {
      const data = await readFile(join(this.directory, basename(image.fileName)));
      return { data, mimeType: image.mimeType };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") {
        throw new ApiError(404, "IMAGE_NOT_FOUND", "找不到该图片");
      }
      throw error;
    }
  }
}
