import { useState } from "react";
import SideMenuChapterHeader from "@/domain/student/component/video/SideMenu/SideMenuChapterHeader";
import SideMenuVideoList from "@/domain/student/component/video/SideMenu/SideMenuVideoList";
import type { VideoData } from "@/domain/student/component/video/SideMenu/SideMenuVideoListItem";
import { isBeforeDay } from "@/shared/utils/dateUtils";

export interface VideoListData {
  contentsId?: number;
  contentsTitle?: string;
  videos?: VideoData[];
  completedVideos?: number;
  totalVideos?: number;
}

interface SideMenuItemProps {
  videoLists: VideoListData[];
  isMenuOpen: boolean;
}

const SideMenuItem = ({ videoLists, isMenuOpen }: SideMenuItemProps) => {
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
    <nav className="overflow-y-auto">
      <ul>
        {videoLists.map((list) => {
          const id = list.contentsId ?? 0;
          const open = openMap[id];
          const releasedVideoNum =
            list.videos?.filter((video) => isBeforeDay(video.releasedDate))
              .length || 0;

          const isVideosAvailable = releasedVideoNum !== 0;

          return (
            <li key={id}>
              {/* 챕터 헤더 */}
              <SideMenuChapterHeader
                id={id}
                isVideosAvailable={isVideosAvailable}
                title={list.contentsTitle}
                isOpen={open}
                onToggle={toggleChapter}
                isMenuOpen={isMenuOpen}
              />

              {/* 비디오 목록 */}
              {open && list.videos && (
                <SideMenuVideoList
                  videos={list.videos}
                  chapterId={list.contentsId}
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
