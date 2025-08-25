import { createApi } from "@/shared/api/core/createApi";
import type { Components } from "@/shared/types/openapi/openapi-type";
import { useMutation, useQueryClient } from "@tanstack/react-query";

/* endpoint 정의 */
const chaptersApi = createApi("/chapters");

/* Chapter 관련 타입 정의 */
type ChapterCreateRequest = Components["schemas"]["ChapterCreateRequest"];
type ChapterUpdateRequest = Components["schemas"]["ChapterUpdateRequest"];
type ChapterResponse = Components["schemas"]["ChapterResponse"];

// 챕터 생성
const createChapter = (request: ChapterCreateRequest) => {
  return chaptersApi.post<ChapterResponse, ChapterCreateRequest>(``, request);
};

// 챕터 삭제
const deleteChapter = (chapterId: number) => {
  return chaptersApi.del<void>(`/${chapterId}`);
};

// 챕터 수정
const updateChapter = (chapterId: number, request: ChapterUpdateRequest) => {
  return chaptersApi.patch<ChapterResponse, ChapterUpdateRequest>(
    `/${chapterId}`,
    request
  );
};

// ================
// chapter 관련 훅 정의
// ================
export const useCreateChapter = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (request: ChapterCreateRequest) => createChapter(request),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["chapters"] });
    },
  });
};

export const useDeleteChapter = (chapterId: number) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => deleteChapter(chapterId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["chapters"] });
    },
  });
};

export const useUpdateChapter = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      chapterId,
      request,
    }: {
      chapterId: number;
      request: ChapterUpdateRequest;
    }) => updateChapter(chapterId, request),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["chapters"] });
    },
  });
};
