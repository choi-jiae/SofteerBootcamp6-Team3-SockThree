import { useCallback } from "react";
import {
  useCreateChapter,
  useUpdateChapter,
} from "@/domain/instructor/api/chapters";
import { useSelectVideo } from "@/domain/instructor/hook/uploadVideoModal/useSelectVideo";
import { useUpdateChapterTitle } from "@/domain/instructor/hook/uploadVideoModal/useUpdateChapterTitle";
import { useUploadVideoValidation } from "@/domain/instructor/hook/uploadVideoModal/useUploadVideoValidation";
import { useUploadVideo } from "@/domain/instructor/hook/uploadVideoModal/useUploadVideo";
import { useUploadContext } from "@/domain/instructor/context/upload/UploadContext";
interface VideoData {
  id: string;
  file: File;
  videoName: string;
  videoLength: number;
  videoTitle: string;
  videoDescription: string;
}

interface UseUploadVideoModalProps {
  initialTitle?: string;
  onClose: () => void;
}

export const useUploadVideoModal = ({
  initialTitle = "",
  onClose,
}: UseUploadVideoModalProps) => {
  // Context에서 업로드 상태 가져오기
  const { clearProgress } = useUploadContext();

  // 비디오 선택 훅 사용
  const {
    selectedVideos,
    fileInputRef,
    handleFileInputClick,
    handleFileSelect,
    handleVideoDelete,
    resetSelectedVideos,
    updateVideoInfo,
    getVideoInfo,
  } = useSelectVideo();

  // 목차명 변경 훅 사용
  const {
    contentsTitle,
    contentsTitleMaxLength,
    handleContentsTitleChange: originalHandleContentsTitleChange,
    resetTitle,
  } = useUpdateChapterTitle(initialTitle);

  // 입력 검증 훅 사용
  const {
    validationErrors,
    validateInputs,
    resetChapterTitleError,
    resetVideoErrors,
  } = useUploadVideoValidation({
    contentsTitle,
    selectedVideos,
  });

  // 비디오 업로드 훅 사용
  const { uploadVideosToS3 } = useUploadVideo(
    [...selectedVideos].reverse(),
    getVideoInfo
  );

  // 목차명 변경 시 에러 클리어
  const handleContentsTitleChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      originalHandleContentsTitleChange(event);
      if (validationErrors.chapterTitle) {
        resetChapterTitleError();
      }
    },
    [
      originalHandleContentsTitleChange,
      validationErrors.chapterTitle,
      resetChapterTitleError,
    ]
  );

  // 비디오 정보 업데이트 시 에러 클리어
  const updateVideoInfoWithValidation = useCallback(
    (
      videoId: string,
      field: "videoTitle" | "videoDescription",
      value: string
    ) => {
      updateVideoInfo(videoId, field, value);

      // 해당 비디오의 에러 클리어
      if (validationErrors.videos?.[videoId]) {
        resetVideoErrors(videoId);
      }
    },
    [updateVideoInfo, validationErrors.videos, resetVideoErrors]
  );

  // 상태 초기화
  const resetState = () => {
    resetSelectedVideos();
    resetTitle();
    clearProgress(); // 업로드 진행 상태도 초기화
  };

  const updateChapter = useUpdateChapter();
  const createChapter = useCreateChapter();

  const handleUpdateChapter = async (chapterId: number) => {
    try {
      const updatedChapter = await updateChapter.mutateAsync({
        chapterId: chapterId,
        request: {
          name: contentsTitle,
        },
      });
      console.log("챕터 수정 성공:", updatedChapter);
      return true;
    } catch (error) {
      console.error("챕터 수정 중 오류:", error);
      alert("챕터 수정에 실패했습니다.");
      return false;
    }
  };

  const handleCreateChapter = async (lectureId: number) => {
    try {
      const newChapter = await createChapter.mutateAsync({
        lectureId,
        name: contentsTitle,
      });
      console.log("챕터 생성 성공:", newChapter);
      return newChapter.id;
    } catch (error) {
      console.error("챕터 생성 중 오류:", error);
      alert("챕터 생성에 실패했습니다.");
      return false;
    }
  };

  // 동영상 업로드 및 챕터 생성
  const handleUploadClick = async (
    chapterId: number | null,
    lectureId: number
  ) => {
    const isValid = validateInputs();
    if (!isValid) {
      console.log("입력 검증 실패");
      return false;
    }

    try {
      onClose();
      if (chapterId) {
        // 챕터 수정 모드
        const updateResult = await handleUpdateChapter(chapterId);
        if (updateResult === false) {
          return false;
        }

        await uploadVideosToS3(chapterId, lectureId);
      } else {
        // 챕터 생성 모드
        const newChapterId = await handleCreateChapter(lectureId);
        if (!newChapterId) {
          return false;
        }

        await uploadVideosToS3(newChapterId, lectureId);
      }

      resetState();

      return true;
    } catch (error) {
      console.error("업로드 중 예외 발생:", error);
      alert("업로드 중 오류가 발생했습니다.");
      return false;
    }
  };

  return {
    contentsTitle,
    selectedVideos,
    fileInputRef,
    contentsTitleMaxLength,
    validationErrors,

    handleFileInputClick,
    handleFileSelect,
    handleVideoDelete,
    handleContentsTitleChange,
    handleUploadClick,
    updateVideoInfo: updateVideoInfoWithValidation,
  };
};

export type { VideoData };
