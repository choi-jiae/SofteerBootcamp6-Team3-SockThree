import { useState } from "react";
import SideMenuChapterHeader from "@/domain/instructor/component/video/SideMenu/SideMenuChapterHeader";
import SideMenuVideoList from "@/domain/instructor/component/video/SideMenu/SideMenuVideoList";

export interface VideoData {
  id: number;
  videoTitle: string;
  duration: number;
  updatedDate: Date;
  watchedTime?: number;
  isCompleted?: boolean;
}

export interface VideoListData {
  contentsId?: number;
  contentsTitle?: string;
  videos?: VideoData[];
  completedVideos?: number;
  totalVideos?: number;
}

interface SideMenuItemProps {
  videoLists: VideoListData[];
  activeVideoId?: number;
  onSelectVideo?: (videoId: number) => void;
  isMenuOpen: boolean;
}

const SideMenuItem = ({
  videoLists,
  activeVideoId,
  onSelectVideo,
  isMenuOpen,
}: SideMenuItemProps) => {
  const [openMap, setOpenMap] = useState<Record<number, boolean>>(() =>
    videoLists.reduce(
      (acc, list) => {
        if (list.contentsId != null) acc[list.contentsId] = true;
        return acc;
      },
      {} as Record<number, boolean>
    )
  );

  const toggleChapter = (id: number) => {
    setOpenMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <nav>
      <ul>
        {videoLists.map((list) => {
          const id = list.contentsId ?? 0;
          const open = openMap[id];

          return (
            <li key={id}>
              {/* 챕터 헤더 */}
              <SideMenuChapterHeader
                id={id}
                title={list.contentsTitle}
                isOpen={open}
                onToggle={toggleChapter}
                isMenuOpen={isMenuOpen}
              />

              {/* 비디오 목록 */}
              {open && list.videos && (
                <SideMenuVideoList
                  videos={list.videos}
                  activeVideoId={activeVideoId}
                  onSelectVideo={onSelectVideo}
                  isMenuOpen={isMenuOpen}
                />
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default SideMenuItem;
