import { createApi } from "@/shared/api/core/createApi";
import type { GetResponse } from "@/shared/utils/apiTypeMapper.ts";
import type { components } from "@/shared/types/openapi/openapi";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

/* endpoint 정의 */
const assignmentsApi = createApi("/assignments");

/* Assignment 관련 타입 정의 - apiTypeMapper 사용 */
type Pageable = components["schemas"]["Pageable"];
type FeedbackUpdateRequest = { feedback: string }; // 스웨거 오류로 직접 정의
export type AssignmentCreateRequest =
  components["schemas"]["AssignmentCreateRequest"];
type AssignmentSubmissionResponse =
  GetResponse<"/assignments/submissions/{submissionId}">;
type PageAssignmentSubmissionResponse =
  GetResponse<"/assignments/{assignmentId}/submissions">;

// 과제 제출 피드백 업데이트
const updateFeedback = (
  submissionId: number,
  request: FeedbackUpdateRequest
) => {
  return assignmentsApi.post<
    AssignmentSubmissionResponse,
    FeedbackUpdateRequest
  >(`/submissions/${submissionId}/feedback`, request, {
    headers: {
      "Content-Type": "application/json",
    },
  });
};

// 특정 과제의 모든 제출 조회
const getSubmissionsByAssignment = (
  pageable: Pageable,
  assignmentId: number
) => {
  return assignmentsApi.get<PageAssignmentSubmissionResponse>(
    `/${assignmentId}/submissions`,
    pageable
  );
};

/* Assignment */

// 과제 삭제
export const deleteAssignment = (assignmentId: number) => {
  return assignmentsApi.del<void>(`/${assignmentId}`);
};

export const createAssignment = (
  request: AssignmentCreateRequest,
  file: File
) => {
  const formData = new FormData();

  if (!file) {
    throw new Error("File is required for assignment creation");
  }
  formData.append("file", file);
  formData.append(
    "request",
    new Blob([JSON.stringify(request)], {
      type: "application/json",
    })
  );
  return assignmentsApi.post<void, FormData>("", formData);
};

export const useUpdateFeedback = (
  submissionId: number,
  assignmentId: number
) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (feedback: FeedbackUpdateRequest) => {
      return updateFeedback(submissionId, feedback);
    },
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: ["submissionsByAssignment", assignmentId],
      });
    },
  });
};

export const useSubmissionsByAssignment = (
  assignmentId: number,
  pageable: Pageable
) => {
  return useQuery({
    queryKey: ["submissionsByAssignment", assignmentId],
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

export const useCreateAssignment = (lectureId: number) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      request,
      file,
    }: {
      request: AssignmentCreateRequest;
      file: File;
    }) => {
      return createAssignment(request, file);
    },
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: ["assignments", "lecture", lectureId],
      });
    },
  });
};
