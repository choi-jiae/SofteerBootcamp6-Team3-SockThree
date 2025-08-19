import type { VideoData } from "@/shared/types/video";
import { formatSecondsToMMSS } from "@/shared/utils/timeUtils";

interface VideoSideMenuVideoListItemProps {
  video: VideoData;
  isActive: boolean;
  onSelectVideo: (videoId: number) => void;
  isMenuOpen: boolean;
}
const VideoSideMenuVideoListItem = ({
  video,
  isActive,
  onSelectVideo,
  isMenuOpen,
}: VideoSideMenuVideoListItemProps) => {
  const isCompleted = video.watchedTime
    ? video.watchedTime >= video.duration
    : false;
  return (
    <li key={video.id}>
      {isMenuOpen && (
        <button
          onClick={() => onSelectVideo(video.id)}
          className={`typo-label-1 flex w-full items-center gap-3 bg-white p-5 text-left text-black ${
            isActive ? "bg-main-50 text-main-500" : "hover:bg-gray-50"
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              isCompleted ? "bg-main-500" : "bg-gray-300"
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

export default VideoSideMenuVideoListItem;
