import { useEffect, useState } from "react";
import VideoListItem from "@/domain/instructor/component/video/VideoListItem";

import TriangleUpIcon from "@/assets/icons/default/triangle-up.svg?react";
import TriangleDownIcon from "@/assets/icons/default/triangle-down.svg?react";
import EditIcon from "@/assets/icons/default/edit.svg?react";
import { useUploadContext } from "@/domain/instructor/context/upload/UploadContext";

interface VideoData {
  id: number;
  localVideoId?: string; // 업로드 중인 비디오의 로컬 ID
  videoTitle: string;
  duration: number;
  uploadDate: Date;
  releaseDate: Date;
  streamable: boolean;
  isUploading: boolean;
  uploadProgress?: number;
}

interface VideoListProps {
  chapterId?: number;
  chapterTitle?: string;
  videos?: VideoData[];
  onEditClick: () => void;
}

const VideoList = ({
  chapterId = 1,
  chapterTitle = "목차명을 입력하세요.",
  videos = [],
  onEditClick,
}: VideoListProps) => {
  const [isListOpen, setIsListOpen] = useState(true);
  const { isUploading } = useUploadContext();

  const handleToggleClick = () => {
    setIsListOpen((prev) => !prev);
  };

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isUploading) {
        e.preventDefault();
        e.returnValue =
          "강의 동영상 업로드가 취소될 수 있습니다. 새로 고침 하시겠습니까?";
        return "강의 동영상 업로드가 취소될 수 있습니다. 새로 고침 하시겠습니까?";
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [isUploading]);

  return (
    <>
      <div
        id={`${chapterId}`}
        className="flex w-full flex-col gap-4 rounded-xl bg-white px-[1.625rem] py-[1.5rem] transition-all duration-300 ease-in-out"
      >
        {/* 헤더 */}
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <h2 className="typo-body-4">{chapterTitle}</h2>
            <div className="flex flex-row items-center gap-[.6875rem]">
              <p className="typo-label-0 py-[.625rem] text-gray-600">
                총 강의 수{" "}
                <span className="text-main-500">{videos.length}</span> 개
              </p>
              <button onClick={handleToggleClick} className="cursor-pointer">
                {isListOpen ? (
                  <TriangleUpIcon className="w-[1.0625rem] text-gray-500" />
                ) : (
                  <TriangleDownIcon className="w-[1.0625rem] text-gray-500" />
                )}
              </button>
            </div>
          </div>

          {/* 토글 버튼 */}
          <div className="flex items-center gap-[3.625rem]">
            <button onClick={onEditClick}>
              <EditIcon className="w-[1.4375rem] cursor-pointer text-gray-600" />
            </button>
          </div>
        </div>

        {/* VideoListItem 목록 (isListOpen일 때만 표시) */}
        {isListOpen && (
          <div className="flex flex-col gap-[.75rem] pt-[1.125rem] pb-[.75rem]">
            {videos.map((video) => (
              <VideoListItem
                key={video.id}
                videoId={video.id}
                localVideoId={video.localVideoId}
                chapterId={chapterId}
                title={video.videoTitle}
                duration={video.duration}
                uploadDate={video.uploadDate}
                releaseDate={video.releaseDate}
                streamable={video.streamable}
                isUploading={video.isUploading}
                uploadProgress={video.uploadProgress}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default VideoList;
