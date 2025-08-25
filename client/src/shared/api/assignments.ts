import { createApi } from "@/shared/api/core/createApi";
import type { Components } from "@/shared/types/openapi/openapi-type";
import { useQuery } from "@tanstack/react-query";

/* endpoint 정의 */
const assignmentsApi = createApi("/assignments");

/* Assignment 관련 타입 정의 */
export type AssignmentResponse = Components["schemas"]["AssignmentResponse"];

// 과제 단일 조회
const getAssignment = (assignmentId: number) => {
  return assignmentsApi.get<AssignmentResponse>(`/${assignmentId}`);
};

const getAssignmentsByLectureId = (lectureId: number) => {
  return assignmentsApi.get<AssignmentResponse[]>(
    `/lectures/${lectureId}/assignments`
  );
};

export const useAssignment = (assignmentId: number) => {
  return useQuery({
    queryKey: ["assignment", assignmentId],
    queryFn: () => getAssignment(assignmentId),
    enabled: !!assignmentId,
  });
};

export const useAssignmentsByLectureId = (lectureId: number) => {
  return useQuery({
    queryKey: ["assignments", "lecture", lectureId],
    queryFn: () => getAssignmentsByLectureId(lectureId),
    enabled: !!lectureId,
  });
};
