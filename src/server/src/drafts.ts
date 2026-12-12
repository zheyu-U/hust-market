import { ApiError, modelUnavailable } from "./errors.js";
import type { DraftInput, DraftResult } from "./types.js";

export interface DraftImage {
  data: Buffer;
  mimeType: string;
}

export interface DraftModel {
  generate(input: DraftInput, images: DraftImage[]): Promise<DraftResult>;
}

export interface ChatDraftOptions {
  endpoint?: string;
  model?: string;
  apiKey?: string;
  timeoutMs?: number;
  fetch?: typeof fetch;
}

function validDraftFields(value: unknown): value is Omit<DraftResult, "kind"> {
  if (typeof value !== "object" || value === null) return false;
  const result = value as Record<string, unknown>;
  if (result.title !== null && typeof result.title !== "string") return false;
  if (typeof result.description !== "string") return false;
  if (result.area !== null && typeof result.area !== "string") return false;
  if (typeof result.price !== "object" || result.price === null) return false;
  const price = result.price as Record<string, unknown>;
  if (price.mode === "amount") {
    return typeof price.amountFen === "number" &&
      Number.isSafeInteger(price.amountFen) && price.amountFen >= 0;
  }
  return (price.mode === "offer" || price.mode === "unspecified") && price.amountFen === null;
}

export function parseDraftResult(text: string, kind: DraftInput["kind"]): DraftResult {
  let content = text.trim();
  if (content.startsWith("```") && content.endsWith("```")) {
    content = content.replace(/^```(?:json)?\s*/i, "").slice(0, -3).trim();
  }
  let value: unknown;
  try {
    value = JSON.parse(content);
  } catch {
    throw modelUnavailable();
  }
  if (!validDraftFields(value)) throw modelUnavailable();
  return {
    kind,
    title: value.title,
    description: value.description,
    area: value.area,
    price: value.price.mode === "amount"
      ? { mode: "amount", amountFen: value.price.amountFen }
      : { mode: value.price.mode, amountFen: null },
  };
}

export class ChatDraftModel implements DraftModel {
  private readonly endpoint?: string;
  private readonly model?: string;
  private readonly apiKey?: string;
  private readonly timeoutMs: number;
  private readonly fetcher: typeof fetch;

  constructor(options: ChatDraftOptions = {}) {
    if (options.endpoint && options.model) {
      try {
        const url = new URL(options.endpoint);
        if (url.protocol === "http:" || url.protocol === "https:") {
          this.endpoint = options.endpoint;
          this.model = options.model;
        }
      } catch {
        this.endpoint = undefined;
      }
    }
    this.timeoutMs = options.timeoutMs ?? 20000;
    this.apiKey = options.apiKey;
    this.fetcher = options.fetch ?? fetch;
  }

  async generate(input: DraftInput, images: DraftImage[]): Promise<DraftResult> {
    if (!this.endpoint || !this.model || !Number.isFinite(this.timeoutMs) || this.timeoutMs <= 0) {
      throw modelUnavailable();
    }
    const { kind, sourceText } = input;
    const kindLabel = kind === "sell" ? "出售" : "求购";
    const content: unknown[] = [{
      type: "text",
      text: sourceText.trim() ? sourceText : "请根据附图整理草稿。",
    }];
    for (const image of images) {
      content.push({
        type: "image_url",
        image_url: { url: `data:${image.mimeType};base64,${image.data.toString("base64")}` },
      });
    }
    try {
      const response = await this.fetcher(this.endpoint, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          ...(this.apiKey ? { authorization: `Bearer ${this.apiKey}` } : {}),
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            {
              role: "system",
              content: [
                `你把校园二手交易原话或图片整理成中文发布草稿。用户已选择「${kindLabel}」（${kind}），按此类型整理。`,
                "只提取已有信息，不编造标题、地点、价格或预算。重量、功率、容量不是价格。无法确定的标题或地点为 null。",
                "price 包含 mode 和 amountFen。带价来用 offer，未写价格或预算用 unspecified，两者的 amountFen 均为 null。明确金额用 amount，amountFen 为整数分。",
                "只输出 JSON 对象，字段为 title、description、area、price，不要 Markdown。",
              ].join("\n"),
            },
            { role: "user", content },
          ],
        }),
        signal: AbortSignal.timeout(this.timeoutMs),
      });
      if (!response.ok) throw new Error("Model request failed");
      const body = await response.json() as { choices?: { message?: { content?: unknown } }[] };
      const text = body.choices?.[0]?.message?.content;
      if (typeof text !== "string") throw new Error("Invalid model response");
      return parseDraftResult(text, kind);
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw modelUnavailable();
    }
  }
}
