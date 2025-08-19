import SideMenuVideoListItem from "@/domain/instructor/component/video/SideMenu/SideMenuVideoListItem";
import { useLectureCurriculum } from "@/shared/api/lectures";
import type {
  ChapterResponse,
  VideoResponse,
} from "@/domain/instructor/page/course/VideoUploadPage";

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

const toSideMenuVideoListVM = (chapter: ChapterResponse) => ({
  videos: chapter.videos.map((video: VideoResponse) => ({
    id: video.videoId,
    videoTitle: video.videoName,
    duration: video.videoDuration,
    uploadDate: new Date(video.videoUpdateDate),
    releaseDate: new Date(video.videoPublicationDate),
    streamable: video.streamable,
    isUploading: false, // init state
    uploadProgress: 0, // init state
  })),
});

const useCurriculumData = (lectureId: number) => {
  const { data: curriculumData, isLoading } = useLectureCurriculum(lectureId);

  return {
    lectureId: curriculumData?.lectureId || 0,
    lectureVideoCount: curriculumData?.lectureVideoCount || 0,
    chapters:
      curriculumData?.chapters.map((chapter: ChapterResponse) =>
        toSideMenuVideoListVM(chapter)
      ) || [],
    isLoading,
  };
};

export default SideMenuVideoList;
