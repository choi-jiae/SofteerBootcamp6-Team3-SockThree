import { createApi } from "@/shared/api/core/createApi";
import type { Components } from "@/shared/types/openapi-type";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

/* endpoint 정의 */
const assignmentsApi = createApi("/assignments");

/* Assignment 관련 타입 정의 */
type Pageable = Components["schemas"]["Pageable"];
type FeedbackUpdateRequest = Components["schemas"]["FeedbackUpdateRequest"];
type AssignmentSubmissionResponse =
  Components["schemas"]["AssignmentSubmissionResponse"];
type PageAssignmentSubmissionResponse =
  Components["schemas"]["PageAssignmentSubmissionResponse"];

// 과제 제출 피드백 업데이트
const updateFeedback = (
  submissionId: number,
  request: FeedbackUpdateRequest
) => {
  return assignmentsApi.put<
    AssignmentSubmissionResponse,
    FeedbackUpdateRequest
  >(`submissions/${submissionId}/feedback`, request);
};

// 특정 과제의 모든 제출 조회
const getSubmissionsByAssignment = (
  pageable: Pageable,
  assignmentId: number
) => {
  return assignmentsApi.get<PageAssignmentSubmissionResponse>(
    `/assignments/${assignmentId}/submissions`,
    { pageable }
  );
};

/* Assignment */
// 과제 수정 - 백엔드 수정 요청
// const updateAssignment = (
//   assignmentId: number,
// ) => {
//   return assignmentsApi.put<AssignmentResponse, void>(
//     `/${assignmentId}`,
//   );
// }

// 과제 삭제
const deleteAssignment = (assignmentId: number) => {
  return assignmentsApi.del<void>(`/${assignmentId}`);
};

// 과제 생성 - 백엔드 수정 요청
// const createAssignment = (request: Components["schemas"]["AssignmentRequest"]) => {
//   return assignmentsApi.post<AssignmentResponse, Components["schemas"]["AssignmentRequest"]>(
//     "",
//     request
//   );
// };

export const useUpdateFeedback = (
  submissionId: number,
  request: FeedbackUpdateRequest
) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => updateFeedback(submissionId, request),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: ["submissionsByAssignment", submissionId],
      });
    },
  });
};

export const useSubmissionsByAssignment = (
  assignmentId: number,
  pageable: Pageable
) => {
  return useQuery({
    queryKey: ["submissionsByAssignment", assignmentId, pageable],
    queryFn: () => getSubmissionsByAssignment(pageable, assignmentId),
    enabled: !!assignmentId,
  });
};

export const useDeleteAssignment = (assignmentId: number) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => deleteAssignment(assignmentId),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: ["assignments"],
      });
    },
  });
};
