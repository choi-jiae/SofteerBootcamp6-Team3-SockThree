import { useCallback, useRef, useState } from "react";
import { getVideoDuration } from "@/shared/utils/videoUtils";

interface VideoData {
  id: string;
  file: File;
  videoName: string;
  videoLength: number;
  videoTitle: string;
  videoDescription: string;
}

export const useSelectVideo = () => {
  const [selectedVideos, setSelectedVideos] = useState<VideoData[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 파일 입력 클릭
  const handleFileInputClick = () => {
    fileInputRef.current?.click();
  };

  // 파일 선택 처리
  const handleFileSelect = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;

      try {
        const durationSec = await getVideoDuration(file);
        const newItem: VideoData = {
          id: crypto.randomUUID(),
          file,
          videoName: file.name,
          videoLength: durationSec,
          videoTitle: "",
          videoDescription: "",
        };

        setSelectedVideos((prev) => [...prev, newItem]);
      } catch (error) {
        console.error("파일 처리 중 오류:", error);
      } finally {
        event.target.value = "";
      }
    },
    [getVideoDuration]
  );

  // 비디오 정보 업데이트
  const updateVideoInfo = (
    videoId: string,
    field: "videoTitle" | "videoDescription",
    value: string
  ) => {
    setSelectedVideos((prev) =>
      prev.map((video) =>
        video.id === videoId ? { ...video, [field]: value } : video
      )
    );
  };

  // 비디오 정보 가져오기
  const getVideoInfo = (videoId: string) => {
    return selectedVideos.find((video) => video.id === videoId);
  };

  // 비디오 삭제
  const handleVideoDelete = useCallback((id: string) => {
    setSelectedVideos((prev) => prev.filter((video) => video.id !== id));
  }, []);

  // 상태 초기화
  const resetSelectedVideos = () => {
    setSelectedVideos([]);
  };

  return {
    selectedVideos,
    fileInputRef,
    handleFileInputClick,
    handleFileSelect,
    handleVideoDelete,
    resetSelectedVideos,
    updateVideoInfo,
    getVideoInfo,
  };
};
