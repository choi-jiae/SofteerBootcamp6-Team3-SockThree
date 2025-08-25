import { createApi } from "@/shared/api/core/createApi";
import type { Components } from "@/shared/types/openapi/openapi-type";
import { useQuery } from "@tanstack/react-query";

/* endpoint 정의 */
const enrollmentsApi = createApi("/enrollments");

/* Enrollment 관련 타입 정의 */

type Pageable = Components["schemas"]["Pageable"];

type PageLectureEnrollmentResponse =
  Components["schemas"]["PageLectureEnrollmentResponse"];

// 특정 강의의 수강생 목록 조회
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
