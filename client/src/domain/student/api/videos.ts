import { createApi } from "@/shared/api/core/createApi";
import type { Components } from "@/shared/types/openapi/openapi-type";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRef, useCallback } from "react";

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
  videosApi.get<PageVideoProgressResponse>("/progress", pageable);

// 비디오 진행 상황 업데이트
const updateVideoProgress = (data: VideoProgressRequest) =>
  videosApi.put<VideoProgressResponse, VideoProgressRequest>(`/progress`, data);

// 특정 비디오 진행 상황 조회
const getVideoProgressByVideoId = (videoId: number) =>
  videosApi.get<VideoProgressResponse>(`/${videoId}/progress/my`);

// 강의별 내 비디오 진행 상황 조회
export const getCurrentStudentProgressByLecture = (lectureId: number) =>
  videosApi.get<VideoProgressResponse[]>(`/progress/lectures/${lectureId}`);

// 비디오 진행 상황 삭제
const deleteVideoProgress = (progressId: number) =>
  videosApi.del<void>(`/progress/${progressId}`);

export const useGetVideoProgress = (pageable: Pageable) => {
  return useQuery({
    queryKey: ["videoProgress"],
    queryFn: () => getVideoProgress(pageable),
  });
};

export const useUpdateVideoProgress = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: VideoProgressRequest) => updateVideoProgress(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["videoProgress"] });
    },
  });
};

// 디바운싱이 적용된 비디오 진행 상황 업데이트 훅
export const useDebouncedUpdateVideoProgress = (
  delay: number = 2000,
  lectureId: number,
  videoId: number
) => {
  const qc = useQueryClient();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const mutation = useMutation({
    mutationFn: (data: VideoProgressRequest) => updateVideoProgress(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["videoProgress", lectureId] });
      qc.invalidateQueries({ queryKey: ["videoProgress", videoId] });
    },
  });

  const debouncedUpdate = useCallback(
    (data: VideoProgressRequest) => {
      // 기존 타이머가 있다면 취소
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      // 새로운 타이머 설정
      timeoutRef.current = setTimeout(() => {
        mutation.mutate(data);
      }, delay);
    },
    [mutation, delay]
  );

  // 즉시 업데이트 (예: 사용자가 동영상을 일시정지하거나 종료할 때)
  const immediateUpdate = useCallback(
    (data: VideoProgressRequest) => {
      // 기존 타이머 취소
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }

      mutation.mutate(data);
    },
    [mutation]
  );

  // 컴포넌트 언마운트 시 타이머 정리
  const cleanupTimeout = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  return {
    debouncedUpdate,
    immediateUpdate,
    cleanupTimeout,
    isLoading: mutation.isPending,
    error: mutation.error,
  };
};

export const useVideoProgressByVideoId = (
  videoId: number,
  isWatched: boolean
) => {
  return useQuery({
    queryKey: ["videoProgress", videoId],
    queryFn: () => getVideoProgressByVideoId(videoId),
    enabled: isWatched,
  });
};

export const useVideoProgressByLectureId = (lectureId: number) => {
  return useQuery({
    queryKey: ["videoProgress", lectureId],
    queryFn: () => getCurrentStudentProgressByLecture(lectureId),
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
