import { demoApi } from "./demo";
import { httpApi } from "./http";
import type { ListingApi } from "./types";

export const api: ListingApi =
  import.meta.env.VITE_API_MODE === "http" ? httpApi : demoApi;

export { ApiError, getErrorMessage } from "./errors";
export * from "./types";
