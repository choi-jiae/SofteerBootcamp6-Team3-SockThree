import { createApi } from "@/shared/api/core/createApi";
import type { Components } from "@/shared/types/openapi-type";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

/* endpoint 정의 */
const enrollmentsApi = createApi("/videos");

/* Video 관련 타입 정의 */
type VideoProgressRequest = Components["schemas"]["VideoProgressRequest"];
type Pageable = Components["schemas"]["Pageable"];
type PageVideoProgressResponse =
  Components["schemas"]["PageVideoProgressResponse"];
type VideoProgressResponse = Components["schemas"]["VideoProgressResponse"];

// 내 비디오 진행 상황 목록 조회
const getVideoProgress = (pageable: Pageable) =>
  enrollmentsApi.get<PageVideoProgressResponse>("/progress", { pageable });

// 비디오 진행 상황 업데이트
const putVideoProgress = (data: VideoProgressRequest) =>
  enrollmentsApi.put<VideoProgressRequest, VideoProgressResponse>(
    `/progress`,
    data
  );

// 특정 비디오 진행 상황 조회
const getVideoProgressByVideoId = (videoId: number) =>
  enrollmentsApi.get<VideoProgressResponse>(`/progress/${videoId}/progress/my`);

// 강의별 내 비디오 진행 상황 조회
const getVideoProgressByLectureId = (lectureId: number, pageable: Pageable) =>
  enrollmentsApi.get<PageVideoProgressResponse>(
    `/progress/lectures/${lectureId}`,
    { pageable }
  );

// 비디오 진행 상황 삭제
const deleteVideoProgress = (progressId: number) =>
  enrollmentsApi.del<void>(`/progress/${progressId}`);

export const useGetVideoProgress = (pageable: Pageable) => {
  return useQuery({
    queryKey: ["videoProgress"],
    queryFn: () => getVideoProgress(pageable),
  });
};

export const usePutVideoProgress = (data: VideoProgressRequest) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => putVideoProgress(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["videoProgress"] });
    },
  });
};

export const useGetVideoProgressByVideoId = (videoId: number) => {
  return useQuery({
    queryKey: ["videoProgress", videoId],
    queryFn: () => getVideoProgressByVideoId(videoId),
  });
};

export const useGetVideoProgressByLectureId = (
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
