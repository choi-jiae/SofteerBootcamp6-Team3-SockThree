import { createApi } from "@/shared/api/core/createApi";
import type { Components } from "@/shared/types/openapi-type";
import { useMutation, useQueryClient } from "@tanstack/react-query";

/* endpoint 정의 */
const lecturesApi = createApi("/lectures");

/* Video 관련 타입 정의 */
type VideoUploadRequest = Components["schemas"]["VideoUploadRequest"];
type VideoUploadResponse = Components["schemas"]["VideoUploadResponse"];

/* 쿼리 키 정의 */
const videoKeys = {
  root: ["video"] as const,
  lectures: () => [...videoKeys.root, "lectures"] as const,
  lecture: (lectureId: number) => [...videoKeys.lectures(), lectureId] as const,
  chapter: (lectureId: number, chapterId: number) =>
    [...videoKeys.lecture(lectureId), "chapter", chapterId] as const,
  upload: (lectureId: number, chapterId: number) =>
    [...videoKeys.chapter(lectureId, chapterId), "upload"] as const,
} as const;

// 영상 업로드
const getPresignedUrl = (
  lectureId: number,
  chapterId: number,
  data: VideoUploadRequest
) =>
  lecturesApi.post<VideoUploadResponse, VideoUploadRequest>(
    `/${lectureId}/chapters/${chapterId}/video`,
    data
  );

//@TODO: S3 업로드 api

export const useGetPresignedUrl = () => {
  const qc = useQueryClient();

  return useMutation<
    VideoUploadResponse,
    Error,
    { lectureId: number; chapterId: number; data: VideoUploadRequest }
  >({
    mutationFn: ({ lectureId, chapterId, data }) =>
      getPresignedUrl(lectureId, chapterId, data),
    onSuccess: (response, { lectureId, chapterId }) => {
      qc.setQueryData(videoKeys.upload(lectureId, chapterId), response);
    },
  });
};
