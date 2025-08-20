import { createApi } from "@/shared/api/core/createApi";
import type { Components } from "@/shared/types/openapi-type";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

/* endpoint 정의 */
const videosApi = createApi("/videos");

/* Video 관련 타입 정의 */
export type VideoProgressRequest =
  Components["schemas"]["VideoProgressRequest"];
export type Pageable = Components["schemas"]["Pageable"];
export type PageVideoProgressResponse =
  Components["schemas"]["PageVideoProgressResponse"];
export type VideoProgressResponse =
  Components["schemas"]["VideoProgressResponse"];

// 내 비디오 진행 상황 목록 조회
const getVideoProgress = (pageable: Pageable) =>
  videosApi.get<PageVideoProgressResponse>("/progress", { pageable });

// 비디오 진행 상황 업데이트
const updateVideoProgress = (data: VideoProgressRequest) =>
  videosApi.put<VideoProgressResponse, VideoProgressRequest>(`/progress`, data);

// 특정 비디오 진행 상황 조회
const getVideoProgressByVideoId = (videoId: number) =>
  videosApi.get<VideoProgressResponse>(`/progress/${videoId}/progress/my`);

// 강의별 내 비디오 진행 상황 조회
export const getVideoProgressByLectureId = (
  lectureId: number,
  pageable: Pageable
) =>
  videosApi.get<PageVideoProgressResponse>(`/progress/lectures/${lectureId}`, {
    pageable,
  });

// 비디오 진행 상황 삭제
const deleteVideoProgress = (progressId: number) =>
  videosApi.del<void>(`/progress/${progressId}`);

export const useGetVideoProgress = (pageable: Pageable) => {
  return useQuery({
    queryKey: ["videoProgress"],
    queryFn: () => getVideoProgress(pageable),
  });
};

export const useUpdateVideoProgress = (data: VideoProgressRequest) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => updateVideoProgress(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["videoProgress"] });
    },
  });
};

export const useVideoProgressByVideoId = (videoId: number) => {
  return useQuery({
    queryKey: ["videoProgress", videoId],
    queryFn: () => getVideoProgressByVideoId(videoId),
  });
};

export const useVideoProgressByLectureId = (
  lectureId: number,
  pageable: Pageable
) => {
  return useQuery({
    queryKey: ["videoProgress", lectureId],
    queryFn: () => getVideoProgressByLectureId(lectureId, pageable),
  });
};

export const useDeleteVideoProgress = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (progressId: number) => deleteVideoProgress(progressId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["videoProgress"] });
    },
  });
};
