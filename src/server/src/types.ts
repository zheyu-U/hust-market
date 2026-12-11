import type { components } from "@hust-market/shared/api";

type Schemas = components["schemas"];

export type Kind = Schemas["Kind"];
export type ListingCategory = Schemas["ListingCategory"];
export type Status = Schemas["Status"];
export type Price = Schemas["Price"];
export type Image = Schemas["Image"];
export type CreateListingInput = Schemas["CreateListing"];
export type UpdateListingInput = Schemas["UpdateListing"];
export type ListingSummary = Schemas["ListingSummary"];
export type ListingDetail = Schemas["ListingDetail"];
export type ListingPage = Schemas["ListingPage"];
export interface DraftInput {
  kind: Kind;
  sourceText: string;
  imageIds: string[];
}
export type DraftResult = Schemas["DraftResult"];

export interface ListingQuery {
  kind: Kind | "all";
  q?: string;
  area?: string;
  limit: number;
  offset: number;
  beforeCreatedAt?: string;
  beforeId?: string;
}

export type PageQuery = Pick<ListingQuery, "limit" | "offset">;
