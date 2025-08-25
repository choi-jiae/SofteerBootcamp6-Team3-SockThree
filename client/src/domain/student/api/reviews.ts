import { createApi } from "@/shared/api/core/createApi";
import type { components } from "@/shared/types/openapi/openapi";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/shared/api/core/error";

/* Endpoint 정의 */
const reviewsApi = createApi("/reviews");

/* Review 관련 타입 정의 */
export type ReviewCreateRequest = components["schemas"]["ReviewCreateRequest"];
export type ReviewUpdateRequest = components["schemas"]["ReviewUpdateRequest"];
export type ReviewResponse = components["schemas"]["ReviewResponse"];
export type Pageable = components["schemas"]["Pageable"];

/* Review */
// 리뷰 작성
const createReview = (data: ReviewCreateRequest) =>
  reviewsApi.post<ReviewResponse, ReviewCreateRequest>("", data);

// 리뷰 수정
const updateReview = (lectureId: number, data: ReviewUpdateRequest) =>
  reviewsApi.put<ReviewResponse, ReviewUpdateRequest>(
    `/lectures/${lectureId}`,
    data
  );

// 리뷰 삭제
const deleteReview = (lectureId: number) =>
  reviewsApi.del<void>(`/lectures/${lectureId}`);

// 내가 작성한 리뷰 조회

const getMyReviewByLecture = async (lectureId: number) => {
  try {
    return await reviewsApi.get<ReviewResponse>(`/lectures/${lectureId}/my`);
  } catch (e: unknown) {
    if (e instanceof ApiError && e.status === 404) {
      return null;
    }
    throw e;
  }
};

// ========================
//   * Review API 훅 *
// ========================

// 쿼리키 규칙
// POST: {
//   LIST: ["review", "list"],
//       DETAIL: (id: number) => ["review", "detail", id],
//       CREATE: ["review", "create"],
//       UPDATE: (id: number) => ["review", "update", id],
//       DELETE: (id: number) => ["review", "delete", id],
// },

// 리뷰 작성
export const useCreateReview = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: createReview,
    onSuccess: async (_, variables) => {
      await qc.invalidateQueries({
        queryKey: ["reviews", variables.lectureId],
      });
      await qc.invalidateQueries({
        queryKey: ["reviews", "my", variables.lectureId],
      });
      await qc.setQueryData(
        ["reviews", "my", variables.lectureId],
        (oldData: ReviewResponse | undefined) =>
          ({
            ...oldData,
            content: variables.content,
            rating: variables.rating,
          }) as ReviewResponse
      );
    },
  });
};

// 리뷰 수정
export const useUpdateReview = (lectureId: number) => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: ({
      lectureId,
      data,
    }: {
      lectureId: number;
      data: ReviewUpdateRequest;
    }) => updateReview(lectureId, data),
    onSuccess: async (variables) => {
      await qc.invalidateQueries({
        queryKey: ["reviews", variables.lectureId],
      });
      await qc.invalidateQueries({
        queryKey: ["reviews", "my", lectureId],
      });
    },
  });
};

// 리뷰 삭제
export const useDeleteReview = (lectureId: number) => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: () => deleteReview(lectureId),
    onSuccess: async () => {
      await qc.invalidateQueries({
        queryKey: ["reviews", lectureId],
      });
      await qc.invalidateQueries({
        queryKey: ["reviews", "my", lectureId],
      });
    },
  });
};

// 내가 작성한 리뷰 조회
export const useMyReviewByLecture = (lectureId: number) => {
  return useQuery({
    queryKey: ["reviews", "my", lectureId],
    queryFn: () => getMyReviewByLecture(lectureId),
    enabled: !!lectureId,
    throwOnError: true,
  });
};
