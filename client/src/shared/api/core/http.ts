import { token } from "@/shared/api/core/token";
import { ApiError } from "@/shared/api/core/error";
import { withReIssue } from "@/shared/api/core/refresh";

export type QueryParams = Record<
  string,
  string | string[] | number | boolean | undefined | object
>;

type RequestOptions<TBody = unknown> = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  path: string; // 상대 경로
  query?: QueryParams; // URL 쿼리 파라미터
  body?: TBody; // JSON 형태의 요청 본문
  headers?: Record<string, string>;
  rawBody?: BodyInit; // JSON 외(FormData)
  signal?: AbortSignal; // AbortController의 signal
};

const buildUrl = (path: string, query?: RequestOptions["query"]) => {
  const base = import.meta.env.VITE_API_BASE_URL;
  const url = new URL(path, base);
  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined) {
        if (Array.isArray(value)) {
          value.forEach((v) => url.searchParams.append(key, String(v)));
        } else {
          url.searchParams.set(key, String(value));
        }
      }
    });
  }
  return url.toString();
};

const _request = async <TRes, TBody = unknown>(
  opts: RequestOptions<TBody>
): Promise<TRes> => {
  const { method = "GET", path, query, body, headers, rawBody } = opts;
  const url = buildUrl(path, query);
  const access = token.get();

  const finalHeaders: Record<string, string> = {
    ...(rawBody ? {} : { "Content-Type": "application/json" }),
    ...(access ? { Authorization: `Bearer ${access}` } : {}),
    ...headers,
  };

  const res = await fetch(url, {
    method,
    credentials: "include", // refresh 쿠키 포함
    headers: finalHeaders,
    body: rawBody ?? (body ? JSON.stringify(body) : undefined),
    signal: opts.signal,
  });

  // 리다이렉트 처리
  if (res.redirected || res.status === 302) {
    const location = res.url;

    if (location) {
      window.location.href = location;
      throw new Error("Redirecting...");
    }
  }

  const text = await res.text();
  const payload = text ? JSON.parse(text) : null;

  if (!res.ok) {
    const message = payload?.message || res.statusText || "API Error";
    const code = payload?.code;
    throw new ApiError({ status: res.status, message, code, details: payload });
  }

  return payload?.data as TRes;
};

// 외부 노출: reissue 포함
export const request = async <TRes, TBody = unknown>(
  opts: RequestOptions<TBody>
) => {
  return withReIssue(() => _request<TRes, TBody>(opts));
};
