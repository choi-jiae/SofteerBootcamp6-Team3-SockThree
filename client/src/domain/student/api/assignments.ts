import { createApi } from "@/shared/api/core/createApi";
import type { Components } from "@/shared/types/openapi/openapi-type";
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
    new Blob([JSON.stringify({ assignmentId, content })], {
      type: "application/json",
    })
  );
  formData.append("file", file);

  return assignmentsApi.post<AssignmentSubmissionResponse, FormData>(
    `/submissions`,
    formData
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
    queryKey: ["currentStudentSubmissions"],
    queryFn: () => getCurrentStudentSubmissions(pagable),
  });
};

export const useCreateSubmission = (assignmentId: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ content, file }: { content: string; file: File }) =>
      createSubmission(assignmentId, content, file),
    onMutate: async ({ content, file }) => {
      // 진행 중인 쿼리 취소
      await queryClient.cancelQueries({
        queryKey: ["mySubmissionByAssignment", assignmentId],
      });
      await queryClient.cancelQueries({
        queryKey: ["currentStudentSubmissions"],
      });

      // 이전 데이터 백업
      const previousSubmission = queryClient.getQueryData([
        "mySubmissionByAssignment",
        assignmentId,
      ]);
      const previousSubmissions = queryClient.getQueryData([
        "currentStudentSubmissions",
      ]);

      const optimisticSubmission = {
        id: Date.now(), // 임시 ID
        assignmentId,
        content,
        fileName: file.name,
        fileUrl: URL.createObjectURL(file), // 임시 파일 URL
        submittedAt: new Date().toISOString(),
        feedback: null,
      };

      // 개별 제출 데이터 업데이트
      queryClient.setQueryData(
        ["mySubmissionByAssignment", assignmentId],
        optimisticSubmission
      );

      // 제출 목록에도 추가 (페이지네이션 고려)
      queryClient.setQueryData(["currentStudentSubmissions"], (old: any) => {
        if (!old) return { content: [optimisticSubmission], totalElements: 1 };
        return {
          ...old,
          content: [optimisticSubmission, ...old.content],
          totalElements: old.totalElements + 1,
        };
      });

      return { previousSubmission, previousSubmissions };
    },
    onError: (_, __, context) => {
      // 에러 시 이전 상태로 롤백
      if (context?.previousSubmission !== undefined) {
        queryClient.setQueryData(
          ["mySubmissionByAssignment", assignmentId],
          context.previousSubmission
        );
      }
      if (context?.previousSubmissions !== undefined) {
        queryClient.setQueryData(
          ["currentStudentSubmissions"],
          context.previousSubmissions
        );
      }
    },
    onSettled: () => {
      setTimeout(() => {
        queryClient.invalidateQueries({
          queryKey: ["currentStudentSubmissions"],
        });
        queryClient.invalidateQueries({
          queryKey: ["mySubmissionByAssignment", assignmentId],
        });
        queryClient.invalidateQueries({
          queryKey: ["submission-check", assignmentId],
        });
      }, 1000);
    },
  });
};

export const useMySubmissionByAssignment = (
  assignmentId: number,
  isSubmitted: boolean
) => {
  return useQuery({
    queryKey: ["mySubmissionByAssignment", assignmentId],
    queryFn: () => getMySubmissionByAssignment(assignmentId),
    enabled: !!assignmentId && isSubmitted,
  });
};

export const useCheckSubmissionStatus = (assignmentId: number) => {
  return useQuery({
    queryKey: ["submission-check", assignmentId],
    queryFn: () => checkSubmissionStatus(assignmentId),
    enabled: !!assignmentId,
  });
};
