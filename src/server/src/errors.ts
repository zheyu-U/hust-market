export class ApiError extends Error {
  constructor(
    readonly statusCode: number,
    readonly code: string,
    message: string,
    readonly field?: string,
  ) {
    super(message);
  }
}

export function invalidInput(field?: string): ApiError {
  return new ApiError(400, "INVALID_INPUT", "请检查输入内容", field);
}

export function notFound(): ApiError {
  return new ApiError(404, "NOT_FOUND", "找不到该帖子");
}

export function modelUnavailable(): ApiError {
  return new ApiError(
    503,
    "MODEL_UNAVAILABLE",
    "暂时无法生成草稿，可以手动填写",
  );
}
