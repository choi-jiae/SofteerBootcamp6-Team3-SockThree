import type { VideoData } from "@/shared/types/video";
import VideoSideMenuVideoListItem from "@/shared/components/video/VideoSideMenuVideoListItem";

interface VideoSideMenuVideoListProps {
  videos: VideoData[];
  activeVideoId?: number;
  onSelectVideo?: (videoId: number) => void;
  isMenuOpen: boolean;
}

const VideoSideMenuVideoList = ({
  videos,
  activeVideoId,
  onSelectVideo,
  isMenuOpen,
}: VideoSideMenuVideoListProps) => {
  return (
    <ul className="flex flex-col">
      {videos.map((video) => {
        const active = video.id === activeVideoId;
        return (
          <VideoSideMenuVideoListItem
            key={video.id}
            video={video}
            isActive={active}
            onSelectVideo={() => onSelectVideo}
            isMenuOpen={isMenuOpen}
          />
        );
      })}
    </ul>
  );
};

export default VideoSideMenuVideoList;
