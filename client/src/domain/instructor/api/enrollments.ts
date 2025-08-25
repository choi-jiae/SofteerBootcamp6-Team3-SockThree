import { createApi } from "@/shared/api/core/createApi";
import type { GetResponse } from "@/shared/utils/apiTypeMapper.ts";
import type { components } from "@/shared/types/openapi/openapi";
import { useQuery } from "@tanstack/react-query";

/* endpoint 정의 */
const enrollmentsApi = createApi("/enrollments");

/* Enrollment 관련 타입 정의 - apiTypeMapper 사용 */
type Pageable = components["schemas"]["Pageable"];
type PageLectureEnrollmentResponse =
  GetResponse<"/enrollments/lecture/{lectureId}">;

// 특정 ��의의 수강생 목록 조회
const getEnrollmentsOfLecture = (lectureId: number, pagable: Pageable) =>
  enrollmentsApi.get<PageLectureEnrollmentResponse>(`/lecture/${lectureId}`, {
    pagable,
  });

export const useEnrollmentsOfLecture = (
  lectureId: number,
  pagable: Pageable
) => {
  return useQuery({
    queryKey: ["enrollments", lectureId],
    queryFn: () => getEnrollmentsOfLecture(lectureId, pagable),
  });
};
