import { createApi } from "@/shared/api/core/createApi";
import type { Components } from "@/shared/types/openapi-type";
import { useQuery } from "@tanstack/react-query";

/* endpoint 정의 */
const assignmentsApi = createApi("/assignments");

/* Assignment 관련 타입 정의 */
type AssignmentResponse = Components["schemas"]["AssignmentResponse"];

// 과제 단일 조회
const getAssignment = (assignmentId: number) => {
  return assignmentsApi.get<AssignmentResponse>(`/${assignmentId}`);
};

export const useAssignment = (assignmentId: number) => {
  return useQuery({
    queryKey: ["assignment", assignmentId],
    queryFn: () => getAssignment(assignmentId),
    enabled: !!assignmentId,
  });
};
