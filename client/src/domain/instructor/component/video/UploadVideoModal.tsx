import EditVideoInfoItem from "@/domain/instructor/component/video/EditVideoInfoItem";
import Button from "@/shared/components/Button";
import GradationChip from "@/shared/components/GradationChip";
import Modal from "@/shared/components/Modal";
import { forwardRef, useCallback } from "react";
import { useUploadVideoModal } from "@/domain/instructor/hook/uploadVideoModal/useUploadVideoModal";

interface UploadVideoModalProps {
  onClose: () => void;
  title: string;
  chapterId: number | null;
  lectureId: number;
}
interface VideoData {
  id: string;
  videoName: string;
  videoLength: number;
  videoTitle: string;
  videoDescription: string;
}

const UploadVideoModal = forwardRef<HTMLDialogElement, UploadVideoModalProps>(
  ({ onClose, title, chapterId, lectureId }, ref) => {
    const {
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
      updateVideoInfo,
    } = useUploadVideoModal({ initialTitle: title, onClose });

    const handleTitleChange = useCallback(
      (videoId: string, title: string) => {
        updateVideoInfo(videoId, "videoTitle", title);
      },
      [updateVideoInfo]
    );

    const handleDescriptionChange = useCallback(
      (videoId: string, description: string) => {
        updateVideoInfo(videoId, "videoDescription", description);
      },
      [updateVideoInfo]
    );

    // Form submit 핸들러
    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      // 업로드 로직 실행
      await handleUploadClick(chapterId, lectureId);
    };

    const renderVideoUploadItems = (selectedVideos: VideoData[]) => {
      if (selectedVideos.length === 0) {
        return (
          <div className="flex h-full items-center justify-center text-gray-400">
            동영상 업로드 버튼을 눌러 동영상을 업로드 해주세요.
          </div>
        );
      } else {
        return selectedVideos.map((video) => (
          <EditVideoInfoItem
            key={video.id}
            id={video.id}
            videoName={video.videoName}
            videoTitle={video.videoTitle}
            videoDescription={video.videoDescription}
            deleteClick={handleVideoDelete}
            onTitleChange={handleTitleChange}
            onDescriptionChange={handleDescriptionChange}
            errors={validationErrors?.videos?.[video.id]} // ✅ 에러 상태 전달
          />
        ));
      }
    };

    return (
      <>
        <Modal ref={ref}>
          <form onSubmit={handleSubmit} noValidate>
            <div className="flex h-[40.5rem] w-[39.625rem] flex-col px-[1.6875rem] py-[2rem]">
              <fieldset className="flex w-full flex-col gap-[1.375rem]">
                <label htmlFor="chapter-title" className="typo-body-4">
                  목차명
                </label>
                <div className="relative w-full">
                  <input
                    id="chapter-title"
                    name="chapterTitle"
                    required
                    type="text"
                    placeholder="목차명을 입력해주세요"
                    value={contentsTitle}
                    onChange={handleContentsTitleChange}
                    maxLength={contentsTitleMaxLength}
                    aria-invalid={!!validationErrors?.chapterTitle}
                    aria-describedby={
                      validationErrors?.chapterTitle
                        ? "chapter-title-error"
                        : undefined
                    }
                    className={`text-body-5 w-full rounded-[.625rem] border px-[1.3125rem] py-[1.375rem] placeholder-gray-400 focus:ring-2 focus:outline-none ${
                      validationErrors?.chapterTitle
                        ? "border-red-500 focus:ring-red-500"
                        : "border-gray-400 focus:ring-main-500"
                    }`}
                  />
                  <span className="text-body-5 absolute top-1/2 right-[1.4375rem] -translate-y-1/2 text-gray-400">
                    {contentsTitle.length}/{contentsTitleMaxLength}자
                  </span>
                </div>

                {/* 목차명 에러 메시지 */}
                {validationErrors?.chapterTitle && (
                  <span
                    id="chapter-title-error"
                    className="text-sm text-red-500"
                    role="alert"
                  >
                    {validationErrors.chapterTitle}
                  </span>
                )}
              </fieldset>

              <hr className="mt-[1.4375rem] mb-[1.4375rem] h-[.0625rem] w-full text-gray-400" />

              <fieldset className="flex w-full flex-col gap-[.8125rem]">
                <div className="flex w-full flex-row items-center justify-between">
                  <label className="typo-body-4">강의 동영상 업로드</label>
                  <button
                    type="button"
                    className="typo-label-0 cursor-pointer"
                    onClick={handleFileInputClick}
                  >
                    <GradationChip>+ 동영상 업로드</GradationChip>
                  </button>
                </div>
                <div className="flex h-[17.4375rem] flex-col gap-[1.125rem] overflow-y-auto">
                  {renderVideoUploadItems(selectedVideos)}
                </div>
              </fieldset>

              <div className="mt-[1.6875rem] flex w-full justify-end gap-[1rem]">
                <Button
                  type="button"
                  variant="default"
                  className="typo-body-4 flex-1/2 rounded-[.9375rem] bg-gray-200 px-4 py-2 text-black hover:bg-gray-400"
                  onClick={onClose}
                >
                  닫기
                </Button>

                <Button
                  type="submit"
                  variant="outline"
                  className="typo-body-4 flex-1/2 rounded-[.9375rem]"
                >
                  강의 등록 완료
                </Button>
              </div>
            </div>
          </form>
        </Modal>

        <input
          type="file"
          accept="video/mp4"
          hidden
          ref={fileInputRef}
          onChange={handleFileSelect}
        />
      </>
    );
  }
);

export default UploadVideoModal;
