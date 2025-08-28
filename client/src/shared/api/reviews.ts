import { createApi } from "@/shared/api/core/createApi";
import type { GetResponse } from "@/shared/utils/apiTypeMapper.ts";
import type { components } from "@/shared/types/openapi/openapi";
import { useQuery } from "@tanstack/react-query";

/* endpoint 정의 */
const reviewsApi = createApi("/reviews");

/* Review 관련 타입 정의 - apiTypeMapper 사용 */
export type Pageable = components["schemas"]["Pageable"];
export type ReviewResponse = GetResponse<"/reviews/{reviewId}">;
export type PageReviewResponse = GetResponse<"/reviews/lectures/{lectureId}">;

/* Review */
// 리뷰 조회
const getReview = (reviewId: number) =>
  reviewsApi.get<ReviewResponse>(`/${reviewId}`);

// 강의별 리뷰 목록 조회
export const getReviewsByLecture = (lectureId: number, pageable: Pageable) =>
  reviewsApi.get<PageReviewResponse>(`/lectures/${lectureId}`, pageable);

// ========================
//   * Review API 훅 *
// ========================

// 리뷰 조회
export const useReview = (reviewId: number) => {
  return useQuery({
    queryKey: ["reviews", reviewId],
    queryFn: () => getReview(reviewId),
    enabled: !!reviewId,
  });
};

// 강의별 리뷰 목록 조회
export const useReviewsByLecture = (lectureId: number, pageable: Pageable) => {
  return useQuery({
    queryKey: ["reviews", lectureId],
    queryFn: () => getReviewsByLecture(lectureId, pageable),
    enabled: !!lectureId,
  });
};
