import type { components } from "../../../shared/api.generated";

export type Kind = components["schemas"]["Kind"];
export type ListingCategory = components["schemas"]["ListingCategory"];
export type Status = components["schemas"]["Status"];
export type Price = components["schemas"]["Price"];
export type Image = components["schemas"]["Image"];
export type ListingSummary = components["schemas"]["ListingSummary"];
export type ListingDetail = components["schemas"]["ListingDetail"];
export type ListingPage = components["schemas"]["ListingPage"];
export type ListingCursor = Pick<ListingSummary, "createdAt" | "id">;
export type DraftInput = Extract<components["schemas"]["DraftInput"], { kind: Kind }>;
export type DraftResult = components["schemas"]["DraftResult"];
export type CreateListing = components["schemas"]["CreateListing"];
export type UpdateListing = components["schemas"]["UpdateListing"];
export type ErrorResponse = components["schemas"]["Error"];

export interface ListListingsParams {
  kind?: Kind | "all";
  q?: string;
  area?: string | null;
  /** 前端分类筛选；HTTP 模式基于现有契约结果过滤，不新增服务端参数。 */
  category?: ListingCategory | ListingCategory[];
  limit?: number;
  offset?: number;
  before?: ListingCursor;
}

export interface PaginationParams {
  limit?: number;
  offset?: number;
}

export interface ListingApi {
  listListings(params?: ListListingsParams): Promise<ListingPage>;
  getListing(id: string): Promise<ListingDetail>;
  uploadImage(file: File): Promise<Image>;
  generateDraft(input: DraftInput): Promise<DraftResult>;
  createListing(input: CreateListing): Promise<ListingDetail>;
  listMyListings(params?: PaginationParams): Promise<ListingPage>;
  updateListing(id: string, input: UpdateListing): Promise<ListingDetail>;
}
