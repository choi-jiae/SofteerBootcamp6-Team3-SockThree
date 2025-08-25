import type { paths } from "../types/openapi/openapi.ts";

// API 응답 타입 추론
export type ApiResponse<
  TPath extends keyof paths,
  TMethod extends keyof paths[TPath],
> = paths[TPath][TMethod] extends {
  responses: { 200: { content: { "*/*": infer TResponse } } };
}
  ? TResponse
  : paths[TPath][TMethod] extends {
        responses: {
          200: { content: { "application/json": infer TResponse } };
        };
      }
    ? TResponse
    : never;

// API 요청 타입 추론
export type ApiRequest<
  TPath extends keyof paths,
  TMethod extends keyof paths[TPath],
> = paths[TPath][TMethod] extends {
  requestBody: { content: { "application/json": infer TRequest } };
}
  ? TRequest
  : paths[TPath][TMethod] extends {
        requestBody: { content: { "multipart/form-data": infer TRequest } };
      }
    ? TRequest
    : never;

// 쿼리 파라미터 타입 추론
export type ApiQuery<
  TPath extends keyof paths,
  TMethod extends keyof paths[TPath],
> = paths[TPath][TMethod] extends {
  parameters: { query: infer TQuery };
}
  ? TQuery
  : never;

// 경로 파라미터 타입 추론
export type ApiPathParams<
  TPath extends keyof paths,
  TMethod extends keyof paths[TPath],
> = paths[TPath][TMethod] extends {
  parameters: { path: infer TPathParams };
}
  ? TPathParams
  : never;

export type GetResponse<TPath extends keyof paths> = ApiResponse<TPath, "get">;
export type PostResponse<TPath extends keyof paths> = ApiResponse<
  TPath,
  "post"
>;
export type PutResponse<TPath extends keyof paths> = ApiResponse<TPath, "put">;
export type DeleteResponse<TPath extends keyof paths> = ApiResponse<
  TPath,
  "delete"
>;

export type PostRequest<TPath extends keyof paths> = ApiRequest<TPath, "post">;
export type PutRequest<TPath extends keyof paths> = ApiRequest<TPath, "put">;
export type PatchRequest<TPath extends keyof paths> = ApiRequest<
  TPath,
  "patch"
>;

export type GetQuery<TPath extends keyof paths> = ApiQuery<TPath, "get">;
export type GetPathParams<TPath extends keyof paths> = ApiPathParams<
  TPath,
  "get"
>;
