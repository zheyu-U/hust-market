import contract from "@hust-market/shared/contract" with { type: "json" };

type JsonSchema = Record<string, unknown>;

function resolveLocalRefs<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => resolveLocalRefs(item)) as T;
  }
  if (typeof value !== "object" || value === null) return value;
  if ("$ref" in value && typeof value.$ref === "string") {
    const siblings = Object.fromEntries(
      Object.entries(value)
        .filter(([key]) => key !== "$ref")
        .map(([key, child]) => [key, resolveLocalRefs(child)]),
    );
    const path = value.$ref.replace(/^#\//, "").split("/");
    let target: unknown = contract;
    for (const segment of path) {
      target = (target as JsonSchema)[segment.replace(/~1/g, "/").replace(/~0/g, "~")];
    }
    if (target === undefined) throw new Error(`Unknown contract reference: ${value.$ref}`);
    return { ...resolveLocalRefs(target), ...siblings } as T;
  }
  return Object.fromEntries(
    Object.entries(value).map(([key, child]) => [key, resolveLocalRefs(child)]),
  ) as T;
}

interface Parameter {
  name: string;
  in: string;
  required?: boolean;
  schema: JsonSchema;
}

interface Operation {
  operationId?: string;
  parameters?: Parameter[];
  requestBody?: { content: Record<string, { schema: JsonSchema }> };
}

interface PathItem {
  parameters?: Parameter[];
  [key: string]: Operation | Parameter[] | undefined;
}

const api = contract as unknown as { paths: Record<string, PathItem> };

function methods(path: PathItem): Operation[] {
  return Object.values(path).filter(
    (method): method is Operation => typeof method === "object" && !Array.isArray(method),
  );
}

function operation(operationId: string): Operation {
  for (const path of Object.values(api.paths)) {
    for (const method of methods(path)) {
      if (method.operationId === operationId) return method;
    }
  }
  throw new Error(`Unknown operation: ${operationId}`);
}

function parameterSchema(operationId: string, location: "query" | "path"): JsonSchema {
  const route = operation(operationId);
  const pathParameters = Object.values(api.paths).find((path) =>
    methods(path).some((method) => method.operationId === operationId),
  )?.parameters ?? [];
  const parameters = [...pathParameters, ...(route.parameters ?? [])];
  return {
    type: "object",
    properties: Object.fromEntries(parameters.filter((parameter) => parameter.in === location).map((parameter) => [parameter.name, resolveLocalRefs(parameter.schema)])),
    required: parameters.filter((parameter) => parameter.in === location && parameter.required).map((parameter) => parameter.name),
    additionalProperties: false,
  };
}

function bodySchema(operationId: string): JsonSchema {
  const route = operation(operationId);
  return resolveLocalRefs(Object.values(route.requestBody!.content)[0]!.schema);
}

export const createListingSchema = bodySchema("createListing");
export const updateListingSchema = bodySchema("updateListing");
export const draftInputSchema = bodySchema("generateDraft");
export const listQuerySchema = parameterSchema("listListings", "query");
export const pageQuerySchema = parameterSchema("listMyListings", "query");
export const idParamsSchema = parameterSchema("getListing", "path");
