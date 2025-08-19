import SideMenuVideoListItem from "@/domain/student/component/video/SideMenu/SideMenuVideoListItem";

export interface VideoData {
  id: number;
  videoTitle: string;
  duration: number;
  updatedDate: Date;
  watchedTime?: number;
}
interface SideMenuVideoListProps {
  videos: VideoData[];
  activeVideoId?: number;
  onSelectVideo?: (videoId: number) => void;
  isMenuOpen: boolean;
}

const SideMenuVideoList = ({
  videos,
  activeVideoId,
  onSelectVideo,
  isMenuOpen,
}: SideMenuVideoListProps) => {
  return (
    <ul className="flex flex-col">
      {videos.map((video) => {
        const active = video.id === activeVideoId;
        return (
          <SideMenuVideoListItem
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

export default SideMenuVideoList;
