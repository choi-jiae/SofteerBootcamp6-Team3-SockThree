import { useCallback, useState } from "react";

interface ValidationErrors {
  chapterTitle?: string;
  videos?: { [videoId: string]: { title?: string; description?: string } };
}

interface VideoInfo {
  id: string;
  videoTitle: string;
  videoDescription: string;
}

interface UseUploadVideoValidationProps {
  contentsTitle: string;
  selectedVideos: VideoInfo[];
}

export const useUploadVideoValidation = ({
  contentsTitle,
  selectedVideos,
}: UseUploadVideoValidationProps) => {
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>(
    {}
  );

  // 입력 검증 함수
  const validateInputs = useCallback(() => {
    const errors: ValidationErrors = {};

    // 목차 제목 검증
    if (!contentsTitle.trim()) {
      errors.chapterTitle = "목차명을 입력해주세요.";
    }

    // 동영상별 제목/설명 검증
    if (selectedVideos.length > 0) {
      errors.videos = {};

      selectedVideos.forEach((video: VideoInfo) => {
        const videoErrors: { title?: string; description?: string } = {};

        if (!video.videoTitle.trim()) {
          videoErrors.title = "강좌명을 입력해주세요.";
        }

        if (!video.videoDescription.trim()) {
          videoErrors.description = "강좌 설명을 입력해주세요.";
        }

        if (videoErrors.title || videoErrors.description) {
          if (!errors.videos) {
            errors.videos = {};
          }
          errors.videos[video.id] = videoErrors;
        }
      });

      // 동영상 에러가 없으면 videos 객체 제거
      if (Object.keys(errors.videos).length === 0) {
        delete errors.videos;
      }
    }

    setValidationErrors(errors);

    // 에러가 있으면 false 반환
    return (
      Object.keys(errors).length === 0 &&
      (!errors.videos || Object.keys(errors.videos).length === 0)
    );
  }, [contentsTitle, selectedVideos]);

  // 목차명 수정 시 에러 초기화
  const resetChapterTitleError = useCallback(() => {
    setValidationErrors((prev) => ({
      ...prev,
      chapterTitle: undefined,
    }));
  }, []);

  // 동영상 제목/설명 수정 시 에러 초기화
  const resetVideoErrors = useCallback((videoId: string) => {
    setValidationErrors((prev) => ({
      ...prev,
      videos: {
        ...prev.videos,
        [videoId]: {
          title: undefined,
          description: undefined,
        },
      },
    }));
  }, []);

  return {
    validationErrors,
    validateInputs,
    resetChapterTitleError,
    resetVideoErrors,
  };
};
