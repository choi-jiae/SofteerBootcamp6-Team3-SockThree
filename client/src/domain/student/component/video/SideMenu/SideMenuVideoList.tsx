import SideMenuVideoListItem from "@/domain/student/component/video/SideMenu/SideMenuVideoListItem";

export interface VideoData {
  id: number;
  videoTitle: string;
  duration: number;
  isCompleted: boolean;
  updatedDate: Date;
  watchedTime?: number;
}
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
