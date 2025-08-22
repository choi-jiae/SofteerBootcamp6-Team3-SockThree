import TriangleRightIcon from "@/assets/icons/default/triangle-right.svg?react";
import ClockIcon from "@/assets/icons/default/clock.svg?react";
import DeleteIcon from "@/assets/icons/default/delete.svg?react";

import { formatDate } from "@/shared/utils/dateUtils";
import ProgressBar from "@/shared/components/ProgressBar";
import { useUploadContext } from "@/shared/context/UploadContext";

import { useNavigate } from "react-router";
import { formatSecondsToMMSS } from "@/shared/utils/timeUtils";

interface VideoListItemProps {
  videoId: number; // 비디오 고유 ID (서버)
  localVideoId?: string; // 로컬 비디오 ID (업로드 시 사용)
  chapterId: number; // 비디오가 속한 챕터 ID
  title: string;
  duration: number;
  uploadDate: Date;
  releaseDate: Date;
  streamable: boolean;
  isUploading: boolean;
  uploadProgress?: number;
}

const VideoListItem = ({
  videoId,
  localVideoId,
  chapterId,
  title,
  duration,
  uploadDate,
  releaseDate,
  streamable,
  isUploading,
  uploadProgress,
}: VideoListItemProps) => {
  const formattedUploadDate = formatDate(uploadDate, ".", true);
  const formattedReleaseDate = formatDate(releaseDate, ".", true);
  const navigate = useNavigate();

  // Context에서 업로드 상태 확인
  const { uploadProgresses } = useUploadContext();

  // 현재 비디오의 업로드 상태 찾기 (서버 videoId 우선, 없으면 localVideoId로)
  const currentUploadStatus = uploadProgresses.find(
    (p) =>
      p.videoId === videoId || (localVideoId && p.localVideoId === localVideoId)
  );

  // Context 상태가 있으면 우선 사용, 없으면 props 사용
  const finalIsUploading = currentUploadStatus
    ? ["pending", "uploading"].includes(currentUploadStatus.status)
    : isUploading;

  const finalUploadProgress =
    currentUploadStatus?.progress ?? uploadProgress ?? 0;

  const getUploadStatusText = () => {
    if (!currentUploadStatus) return "업로드 중";

    switch (currentUploadStatus.status) {
      case "pending":
        return "업로드 대기 중";
      case "uploading":
        return "업로드 중";
      case "completed":
        return "업로드 완료";
      case "error":
        return "업로드 실패";
      default:
        return "업로드 중";
    }
  };

  const handlePlayClick = () => {
    if (finalIsUploading || !streamable) {
      return; // 업로드 중이거나 스트림 불가능한 경우 클릭 무시
    }
    navigate(`chapter/${chapterId}/video/${videoId}`); // 비디오 재생 페이지로 이동
  };

  return (
    <div className="flex w-[72.4375rem] items-center justify-between rounded-[.9375rem] border border-gray-400 px-[1.125rem] py-[.9375rem]">
      {/* 왼쪽: 재생버튼 + 제목 + 시간 */}
      <div className="flex w-[28.125rem] items-center gap-[1.5625rem]">
        {/* 재생 버튼 */}
        <button
          className={`flex h-[3.3125rem] w-[3.3125rem] items-center justify-center rounded-full border border-gray-400 bg-white p-[.875rem] transition-colors duration-200 ${finalIsUploading ? "opacity-50" : "cursor-pointer hover:bg-gray-100"} `}
          disabled={finalIsUploading || !streamable}
          onClick={handlePlayClick}
        >
          <TriangleRightIcon className="w-[1rem] text-gray-400" />
        </button>

        {/* 순서 + 제목 + 시간 */}
        <span className="typo-title-6 w-[15.625rem] cursor-default truncate whitespace-nowrap">
          {title}
        </span>
        <div className="flex flex-row items-center gap-[.625rem]">
          <ClockIcon className="w-[1.1356rem] text-gray-400" />
          <span className="typo-label-1 flex cursor-default items-center">
            {formatSecondsToMMSS(duration, false)}
          </span>
        </div>
      </div>
      <div className="flex items-center justify-end gap-[.9375rem]">
        {/* 업로드 중일 때 : 진행률 + 업로드 중 텍스트 */}
        {finalIsUploading && (
          <>
            <span className="typo-label-1 text-gray-500">
              {getUploadStatusText()}
            </span>
            <ProgressBar
              value={finalUploadProgress}
              type="smallPercent"
              size="sm"
            />
          </>
        )}

        {/* 업로드 실패 시 */}
        {currentUploadStatus?.status === "error" && (
          <div className="flex items-center gap-2">
            <span className="typo-label-1 text-red-500">업로드 실패</span>
            {currentUploadStatus.error && (
              <span className="typo-label-1 text-xs text-red-400">
                {currentUploadStatus.error}
              </span>
            )}
          </div>
        )}

        {!finalIsUploading &&
          !streamable &&
          currentUploadStatus?.status !== "error" && (
            <span className="typo-label-1 text-gray-500">
              비디오 처리 중...
            </span>
          )}

        {/* 업로드 완료 시: 업로드 날짜 + 공개 일정 + 삭제 버튼 */}
        {!finalIsUploading &&
          streamable &&
          currentUploadStatus?.status !== "error" && (
            <>
              <span className="typo-label-1 cursor-default text-gray-700">
                업로드 : {formattedUploadDate}
              </span>
              <span className="typo-label-1 cursor-default text-gray-700">
                공개 일정 : {formattedReleaseDate}
              </span>
              <button className="cursor-pointer">
                <DeleteIcon className="w-[1.4375rem] text-gray-400 hover:text-gray-600" />
              </button>
            </>
          )}
      </div>
    </div>
  );
};

export default VideoListItem;
