import { useNumberParams } from "@/shared/hook/useNumberParams";
import { isBeforeDay } from "@/shared/utils/dateUtils";
import { formatSecondsToMMSS } from "@/shared/utils/timeUtils";

import { useNavigate } from "react-router";

export interface VideoData {
  id: number;
  videoTitle: string;
  duration: number;
  updatedDate: Date;
  releasedDate?: Date;
  watchedTime?: number;
  isCompleted?: boolean;
}

interface SideMenuVideoListItemProps {
  chapterId?: number;
  video: VideoData;
  isMenuOpen: boolean;
}
const SideMenuVideoListItem = ({
  chapterId,
  video,
  isMenuOpen,
}: SideMenuVideoListItemProps) => {
  const { courseId, videoId } = useNumberParams(["courseId", "videoId"]);
  const navigate = useNavigate();
  const isActiveVideo = videoId === video.id;
  const isPublished = isBeforeDay(video.releasedDate);

  const handleSelectVideo = (id: number) => {
    navigate(`/course/${courseId}/curriculum/chapter/${chapterId}/video/${id}`);
  };

  return (
    <li key={video.id}>
      {isMenuOpen && isPublished && (
        <button
          onClick={() => handleSelectVideo(video.id)}
          className={`typo-label-1 flex w-full cursor-pointer items-center gap-3 bg-white p-5 text-left text-black ${
            isActiveVideo ? "bg-main-50 text-main-500" : "hover:bg-gray-50"
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              video.isCompleted ? "bg-main-500" : "bg-gray-300"
            }`}
          />
          <span className="flex-1 truncate">{video.videoTitle}</span>
          <span className="typo-label-4 text-gray-500">
            {formatSecondsToMMSS(video.duration)}
          </span>
        </button>
      )}
    </li>
  );
};

export default SideMenuVideoListItem;
