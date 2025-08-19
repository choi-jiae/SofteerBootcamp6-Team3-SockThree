import { createApi } from "@/shared/api/core/createApi";
import type { Components } from "@/shared/types/openapi-type";
import { useQuery } from "@tanstack/react-query";

/* endpoint 정의 */
const lecturesApi = createApi("/lectures");

/* Lecture 관련 타입 정의 */
export type MyLectureStatusWidgetResponse =
  Components["schemas"]["MyLectureStatusWidgetResponse"];

/* Lectures */

const getLectureSideInfoMyStatus = (lectureId: number) =>
  lecturesApi.get<MyLectureStatusWidgetResponse>(
    `/${lectureId}/side-widget/my-lecture-status`
  );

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
