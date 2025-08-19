import TriangleUp from "@/assets/icons/default/triangle-up.svg?react";
import TriangleDown from "@/assets/icons/default/triangle-down.svg?react";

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

interface SideMenuChapterHeaderProps {
  id: number;
  title?: string;
  isOpen: boolean;
  onToggle: (id: number) => void;
  isMenuOpen: boolean;
}

const SideMenuChapterHeader = ({
  id,
  title,
  isOpen,
  onToggle,
  isMenuOpen,
}: SideMenuChapterHeaderProps) => {
  if (!isMenuOpen) return null;

  return (
    <button
      onClick={() => onToggle(id)}
      className="typo-body-5 flex w-full items-center border-y border-gray-300 bg-white p-5"
    >
      <span>
        {isOpen ? (
          <TriangleUp className="w-[.9375rem] text-gray-500" />
        ) : (
          <TriangleDown className="w-[.9375rem] text-gray-500" />
        )}
      </span>
      <span className="flex-1 truncate">{title}</span>
    </button>
  );
};

export default SideMenuChapterHeader;
