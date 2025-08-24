import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";

import VideoListItem from "@/domain/student/component/video/VideoListItem";

import TriangleUpIcon from "@/assets/icons/default/triangle-up.svg?react";
import TriangleDownIcon from "@/assets/icons/default/triangle-down.svg?react";
import ProgressBar from "@/shared/components/ProgressBar";

import type { VideoData } from "@/domain/student/component/video/VideoListItem";
import { isBeforeDay } from "@/shared/utils/dateUtils";

export interface VideoListData {
  contentsId?: number;
  contentsTitle?: string;
  videos?: VideoData[];
  completedVideos?: number;
  totalVideos?: number;
}
interface VideoListProps {
  content: VideoListData;
}

const VideoList = ({ content }: VideoListProps) => {
  const [isListOpen, setIsListOpen] = useState(true);
  const itemRef = useRef<HTMLDivElement>(null);

  const navigate = useNavigate();

  useEffect(() => {
    if (isListOpen && itemRef.current) {
      setTimeout(() => {
        itemRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
          inline: "nearest",
        });
      }, 100);
    }
  }, [isListOpen]);

  const {
    contentsId = 1,
    contentsTitle = "목차명을 입력하세요.",
    completedVideos = 0,
    videos = [],
  } = content;

  const releasedVideoNum =
    videos?.filter((video) => isBeforeDay(video.releasedDate)).length || 0;

  const isVideosAvailable = releasedVideoNum !== 0;

  const handleVideoClick = (videoId: number) => {
    navigate(`chapter/${contentsId}/video/${videoId}`);
  };

  if (!isVideosAvailable) return null;

  return (
    <div
      id={`${contentsId}`}
      ref={itemRef}
      className="flex w-full flex-col gap-4 rounded-xl bg-white px-[1.625rem] py-[1.5rem] transition-all duration-300 ease-in-out"
    >
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <div className="flex flex-col">
          <h2 className="typo-body-4">{contentsTitle}</h2>
          <div className="flex flex-row items-center gap-[.6875rem]">
            <p className="typo-label-0 py-[.625rem] text-gray-600">
              총 강의 수{" "}
              <span className="text-main-500">{releasedVideoNum}</span> 개
            </p>

            {/* 토글 버튼 */}
            <button
              onClick={() => setIsListOpen((prev) => !prev)}
              className="cursor-pointer"
            >
              {isListOpen ? (
                <TriangleUpIcon className="w-[1.0625rem] text-gray-500" />
              ) : (
                <TriangleDownIcon className="w-[1.0625rem] text-gray-500" />
              )}
            </button>
          </div>
        </div>
        <ProgressBar
          size="xs"
          type="smallRatio"
          current={completedVideos}
          max={releasedVideoNum}
        />
      </div>

      {/* VideoListItem 목록 (isListOpen일 때만 표시) */}
      {isListOpen && (
        <div className="flex flex-col gap-[.75rem] pt-[1.125rem] pb-[.75rem]">
          {videos.map((video) => (
            <VideoListItem
              key={video.id}
              video={video}
              onVideoClick={() => handleVideoClick(video.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default VideoList;
