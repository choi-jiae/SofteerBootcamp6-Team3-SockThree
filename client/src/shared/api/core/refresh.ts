import { token } from "@/shared/api/core/token";
import { ApiError } from "@/shared/api/core/error";
import { redirect } from "react-router";

let refreshingPromise: Promise<string | null> | null = null;

const refreshAccessToken = async () => {
  if (refreshingPromise) return;

  refreshingPromise = (async () => {
    const res = await fetch(
      `${import.meta.env.VITE_API_BASE_URL}/auth/refresh`,
      {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      }
    );

    if (!res.ok) {
      throw new ApiError({
        status: res.status,
        message: "Failed to refresh token",
      });
    }
    const data = await res.json();
    token.clear();
    token.set(data.data.accessToken);
    return data.data.accessToken;
  })().finally(() => {
    refreshingPromise = null;
  });
  return refreshingPromise;
};

export const withReIssue = async <T>(fn: () => Promise<T>) => {
  try {
    return await fn();
  } catch (err) {
    const e = err as ApiError;
    if (e.status === 401 && e.errorClassName === "ACCESS_TOKEN_EXPIRED") {
      try {
        await refreshAccessToken();
        return fn();
      } catch (_refreshError) {
        // 재발급 실패시 login 페이지로 리다이렉트
        token.clear();
        console.error("Token refresh failed:", _refreshError);
        throw redirect("/login");
      }
    }
    throw err;
  }
};
