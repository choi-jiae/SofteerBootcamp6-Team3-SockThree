import { createApi } from "@/shared/api/core/createApi";
import { getTeacherWidget } from "@/shared/api/lectures";
import type { GetResponse } from "@/shared/utils/apiTypeMapper.ts";
import type { components } from "@/shared/types/openapi/openapi";
import {
  useQueries,
  useQuery,
  type UseQueryResult,
} from "@tanstack/react-query";
import type { FilterState } from "@/domain/student/page/search/SearchResultPage.tsx";

/* endpoint 정의 */
const lecturesApi = createApi("/lectures");

/* Lecture 관련 타입 정의 - apiTypeMapper 사용 */
export type Pageable = components["schemas"]["Pageable"];
export type MyLectureStatusWidgetResponse =
  GetResponse<"/lectures/{lectureId}/side-widget/my-lecture-status">;
export type PageLectureBannerResponse = GetResponse<"/lectures/nearly-full">;
export type LectureBannerResponse =
  components["schemas"]["LectureBannerResponse"];
export type RecommendedLectureResponse =
  components["schemas"]["RecommendedLectureResponse"];
export type SearchLecturesResponse = GetResponse<"/lectures/search">;

export type AutocompleteResponse =
  components["schemas"]["AutocompleteResponse"];
/* Lectures */

export const getSearchLectures = (pageable: Pageable, filter: FilterState) =>
  lecturesApi.get<SearchLecturesResponse>("/search", {
    ...pageable,
    ...(filter.query ? { query: filter.query } : {}),
    ...(filter.category ? { category: filter.category } : {}),
    ...(filter.subCategories.length
      ? { subCategories: filter.subCategories } // ← 배열 그대로 넘김(서버 요구사항 충족)
      : {}),
    ...(filter.sort ? { sort: filter.sort } : {}),
  });

export const getAutocomplete = (query: string, limit: number = 10) =>
  lecturesApi.get<AutocompleteResponse[]>("/autocomplete", { query, limit });

const getLectureSideInfoMyStatus = (lectureId: number) =>
  lecturesApi.get<MyLectureStatusWidgetResponse>(
    `/${lectureId}/side-widget/my-lecture-status`
  );

const getNearlyFullLectures = (pageable: Pageable) =>
  lecturesApi.get<PageLectureBannerResponse>("/nearly-full", pageable);

// 추천 강좌 목록 조회
const getRecommendedLectures = () => {
  return lecturesApi.get<RecommendedLectureResponse[]>("/recommendations");
};

export const useLectureSideInfoMyStatus = (lectureId: number | undefined) => {
  return useQuery({
    queryKey: ["lectureSideInfoMyStatus", lectureId],
    queryFn: () => {
      if (!lectureId) {
        throw new Error("lectureId is required");
      }
      return getLectureSideInfoMyStatus(lectureId);
    },
    enabled: !!lectureId,
  });
};

export const useNearlyFullLectures = (pageable: Pageable) => {
  return useQuery({
    queryKey: ["nearlyFullLectures"],
    queryFn: () => getNearlyFullLectures(pageable),
  });
};

export const useNearlyFullLectureCards = (size: number) => {
  const { data: nearlyFullLecturesData } = useNearlyFullLectures({
    page: 0,
    size: size,
  });

  const lectureIds =
    nearlyFullLecturesData?.content?.map(
      (lecture: LectureBannerResponse) => lecture.lectureId
    ) || [];

  const teacherQueries = useQueries({
    queries: lectureIds.map((lectureId) => ({
      queryKey: ["teacher-widget", lectureId],
      queryFn: () => getTeacherWidget(lectureId),
      enabled: !!lectureId,
    })),
  });

  return {
    nearlyFullLecturesData,
    teacherQueries,
    isLoading:
      !nearlyFullLecturesData ||
      teacherQueries.some((query: UseQueryResult) => query?.isLoading),
  };
};

export const useRecommendedLectures = () => {
  return useQuery({
    queryKey: ["recommendedLectures"],
    queryFn: () => getRecommendedLectures(),
  });
};
