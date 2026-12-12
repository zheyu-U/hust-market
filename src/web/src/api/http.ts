import { ApiError } from "./errors";
import { getListingCategory } from "../utils/listing";
import type {
  DraftResult,
  ErrorResponse,
  Image,
  ListingApi,
  ListingCategory,
  ListingDetail,
  ListingPage,
  ListingSummary,
  ListListingsParams,
  PaginationParams,
} from "./types";

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");

  if (init.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  try {
    response = await fetch(path, {
      ...init,
      credentials: "same-origin",
      headers,
    });
  } catch {
    throw new ApiError(0, "NETWORK_ERROR", "无法连接服务，请检查网络后重试。");
  }

  if (!response.ok) {
    let body: ErrorResponse | null = null;

    try {
      body = (await response.json()) as ErrorResponse;
    } catch {
      // A non-JSON error response still receives a consistent client error.
    }

    throw new ApiError(
      response.status,
      body?.error?.code || "REQUEST_FAILED",
      body?.error?.message || "请求未能完成，请稍后重试。",
      body?.error?.field,
    );
  }

  try {
    return (await response.json()) as T;
  } catch {
    throw new ApiError(response.status, "INVALID_RESPONSE", "服务返回了无法识别的数据。");
  }
}

function buildListingsQuery(params: ListListingsParams = {}): string {
  const query = new URLSearchParams();
  query.set("kind", params.kind || "sell");

  const keyword = params.q?.trim();
  if (keyword) query.set("q", keyword);

  const area = params.area?.trim();
  if (area && area !== "全校") query.set("area", area);
  if (params.limit !== undefined) query.set("limit", String(params.limit));
  if (params.offset !== undefined) query.set("offset", String(params.offset));
  if (params.before) {
    query.set("beforeCreatedAt", params.before.createdAt);
    query.set("beforeId", params.before.id);
  }

  return query.toString();
}

async function listListingsByCategory(
  params: ListListingsParams,
  categories: ListingCategory[],
): Promise<ListingPage> {
  const matches: ListingSummary[] = [];
  const batchSize = 50;
  let before = params.before;

  while (true) {
    const result = await request<ListingPage>(
      `/api/listings?${buildListingsQuery({ ...params, limit: batchSize, offset: 0, before })}`,
    );
    matches.push(...result.items.filter((item) => categories.includes(getListingCategory(item))));
    const last = result.items.at(-1);
    if (!last || result.items.length >= result.total) break;
    before = last;
  }

  const offset = params.offset || 0;
  const limit = params.limit || 20;
  return { items: matches.slice(offset, offset + limit), total: matches.length };
}

function buildPaginationQuery(params: PaginationParams = {}): string {
  const query = new URLSearchParams();
  if (params.limit !== undefined) query.set("limit", String(params.limit));
  if (params.offset !== undefined) query.set("offset", String(params.offset));
  const value = query.toString();
  return value ? `?${value}` : "";
}

export const httpApi: ListingApi = {
  listListings(params = {}) {
    const categories = Array.isArray(params.category)
      ? params.category
      : params.category ? [params.category] : [];
    if (categories.length) return listListingsByCategory(params, categories);
    return request<ListingPage>(`/api/listings?${buildListingsQuery(params)}`);
  },

  getListing(id) {
    return request<ListingDetail>(`/api/listings/${encodeURIComponent(id)}`);
  },

  uploadImage(file) {
    const body = new FormData();
    body.append("file", file);
    return request<Image>("/api/uploads", { method: "POST", body });
  },

  generateDraft(input) {
    return request<DraftResult>("/api/drafts", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  createListing(input) {
    return request<ListingDetail>("/api/listings", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  listMyListings(params) {
    return request<ListingPage>(`/api/me/listings${buildPaginationQuery(params)}`);
  },

  updateListing(id, input) {
    return request<ListingDetail>(`/api/listings/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  },
};
