import { useCallback } from "react";
import {
  useCreateChapter,
  useUpdateChapter,
} from "@/domain/instructor/api/chapters";
import { useSelectVideo } from "@/domain/instructor/hook/uploadVideoModal/useSelectVideo";
import { useUpdateTitle } from "@/domain/instructor/hook/uploadVideoModal/useUpdateTitle";

interface VideoData {
  id: string;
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
  // 비디오 선택 훅 사용
  const {
    selectedVideos,
    fileInputRef,
    handleFileInputClick,
    handleFileSelect,
    handleVideoDelete,
    resetSelectedVideos,
  } = useSelectVideo();

  // 목차명 변경 훅 사용
  const {
    contentsTitle,
    contentsTitleMaxLength,
    handleContentsTitleChange,
    updateTitle,
    resetTitle,
  } = useUpdateTitle(initialTitle);

  // 상태 초기화
  const resetState = useCallback(() => {
    resetSelectedVideos();
    resetTitle();
  }, []);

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
    } catch (error) {
      console.error("챕터 생성 중 오류:", error);
      alert("챕터 생성에 실패했습니다.");
      return false;
    }
  };

  // 동영상 업로드 및 챕터 생성
  const handleUploadClick = async (chapterId: number | null, lectureId: number) => {
    if (!contentsTitle.trim()) {
      alert("목차명을 입력해주세요.");
      return false;
    }

    if (chapterId) {
      await handleUpdateChapter(chapterId);
    } else {
      await handleCreateChapter(lectureId);
    }

    resetState();
    onClose();
    return true;
  };

  return {
    contentsTitle,
    selectedVideos,
    fileInputRef,
    contentsTitleMaxLength,

    handleFileInputClick,
    handleFileSelect,
    handleVideoDelete,
    handleContentsTitleChange,
    resetState,
    updateTitle,
    handleUploadClick,
  };
};

export type { VideoData };
