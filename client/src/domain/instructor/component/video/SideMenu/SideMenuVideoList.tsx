import SideMenuVideoListItem from "@/domain/instructor/component/video/SideMenu/SideMenuVideoListItem";
import type { VideoData } from "@/domain/instructor/component/video/SideMenu/SideMenuVideoListItem";
interface SideMenuVideoListProps {
  videos: VideoData[];
  chapterId?: number;
  isMenuOpen: boolean;
}

const SideMenuVideoList = ({
  videos,
  chapterId,
  isMenuOpen,
}: SideMenuVideoListProps) => {
  return (
    <ul className="flex flex-col">
      {videos.map((video) => {
        return (
          <SideMenuVideoListItem
            key={video.id}
            video={video}
            chapterId={chapterId}
            isMenuOpen={isMenuOpen}
          />
        );
      })}
    </ul>
  );
};

export default SideMenuVideoList;
