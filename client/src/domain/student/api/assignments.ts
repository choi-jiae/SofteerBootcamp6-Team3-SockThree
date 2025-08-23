import { createApi } from "@/shared/api/core/createApi";
import type { Components } from "@/shared/types/openapi-type";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

/* endpoint 정의 */
const assignmentsApi = createApi("/assignments");

/* Assignment 관련 타입 정의 */
type Pageable = Components["schemas"]["Pageable"];
type AssignmentSubmissionResponse =
  Components["schemas"]["AssignmentSubmissionResponse"];
type PageAssignmentSubmissionResponse =
  Components["schemas"]["PageAssignmentSubmissionResponse"];

// 파일로 과제 제출 수정
const updateSubmission = (
  submissionId: number,
  content: string,
  file: File
) => {
  const formData = new FormData();
  formData.append(
    "createRequest",
    new Blob([JSON.stringify({ content })], { type: "application/json" })
  );
  formData.append("file", file);

  return assignmentsApi.put<AssignmentSubmissionResponse, FormData>(
    `/submissions/${submissionId}`,
    formData
  );
};

// 과제 제출 삭제
const deleteSubmission = (submissionId: number) => {
  return assignmentsApi.del<void>(`/submissions/${submissionId}`);
};

// 내 과제 제출 목록 조회
const getCurrentStudentSubmissions = (pagable: Pageable) => {
  return assignmentsApi.get<PageAssignmentSubmissionResponse>("/submissions", {
    pagable,
  });
};

// 파일로 과제 제출
const createSubmission = (
  assignmentId: number,
  content: string,
  file: File
) => {
  const formData = new FormData();
  formData.append(
    "createRequest",
    new Blob([JSON.stringify({ assignmentId, content })], { type: "application/json" })
  );
  formData.append("file", file);

  return assignmentsApi.post<AssignmentSubmissionResponse, FormData>(
    `/submissions`,
    formData,
  );
};

// 특정 과제 제출 조회
const getMySubmissionByAssignment = (assignmentId: number) => {
  return assignmentsApi.get<AssignmentSubmissionResponse>(
    `/${assignmentId}/submissions/my`
  );
};

// 과제 제출 여부 확인
const checkSubmissionStatus = (assignmentId: number) => {
  return assignmentsApi.get<{ [key: string]: boolean }>(
    `/${assignmentId}/submissions/check`
  );
};

export const useUpdateSubmission = (
  submissionId: number,
  content: string,
  file: File
) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => updateSubmission(submissionId, content, file),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["currentStudentSubmissions"],
      });
    },
  });
};

export const useDeleteSubmission = (submissionId: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => deleteSubmission(submissionId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["currentStudentSubmissions"],
      });
    },
  });
};

export const useCurrentStudentSubmissions = (pagable: Pageable) => {
  return useQuery({
    queryKey: ["currentStudentSubmissions", pagable],
    queryFn: () => getCurrentStudentSubmissions(pagable),
  });
};

export const useCreateSubmission = (assignmentId: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ content, file }: { content: string; file: File }) =>
      createSubmission(assignmentId, content, file),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["currentStudentSubmissions"],
      });
      queryClient.invalidateQueries({
        queryKey: ["mySubmissionByAssignment", assignmentId],
      });
    },
  });
};

export const useMySubmissionByAssignment = (assignmentId: number) => {
  return useQuery({
    queryKey: ["mySubmissionByAssignment", assignmentId],
    queryFn: () => getMySubmissionByAssignment(assignmentId),
    enabled: !!assignmentId,
  });
};

export const useCheckSubmissionStatus = (assignmentId: number) => {
  return useQuery({
    queryKey: ["submission-check", assignmentId],
    queryFn: () => checkSubmissionStatus(assignmentId),
    enabled: !!assignmentId,
  });
};
