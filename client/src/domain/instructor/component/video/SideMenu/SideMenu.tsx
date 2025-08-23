import SideMenuItem from "@/domain/instructor/component/video/SideMenu/SideMenuItem";

import { formatDate } from "@/shared/utils/dateUtils";
import { useLecture, useLectureCurriculum } from "@/shared/api/lectures";
import type {
  ChapterResponse,
  VideoResponse,
} from "@/domain/instructor/page/course/VideoUploadPage";
import { useNumberParams } from "@/shared/hook/useNumberParams";
import type { VideoData } from "@/domain/instructor/component/video/SideMenu/SideMenuVideoListItem";

export interface VideoListData {
  contentsId: number;
  contentsTitle: string;
  videos: VideoData[];
}

const SideMenu = () => {
  const { courseId } = useNumberParams(["courseId"]);
  const lectureId = courseId || 0;
  const { chapters } = useCurriculumData(lectureId);

  const { data: lectureData } = useLecture(lectureId);
  const { name: courseTitle, startDate, endDate } = lectureData || {};

  return (
    <aside className="absolute right-0 w-[450px] h-screen flex-col overflow-y-auto bg-bg shadow-main">
      {/* 헤더 */}
      <div className="flex items-start gap-3 p-5">
        <div className="flex flex-col gap-3">
          <span className="typo-title-3 truncate">{courseTitle}</span>
          <p className="typo-label-1 text-gray-500">
            {formatDate(startDate, ".", true)}~
            {formatDate(endDate, ".", true)}
          </p>
        </div>
      </div>

      {/* 챕터/비디오 목록 */}
      <SideMenuItem videoLists={chapters} isMenuOpen={true} />
    </aside>
  );
};

const toChapterVM = (chapter: ChapterResponse) => ({
  contentsId: chapter.chapterId,
  contentsTitle: chapter.chapterName,
  videos: chapter.videos.map((video: VideoResponse) => ({
    id: video.videoId,
    videoTitle: video.videoName,
    duration: video.videoDuration,
    updatedDate: new Date(video.videoUpdateDate),
    streamable: video.streamable,
  })),
});

const useCurriculumData = (lectureId: number) => {
  const { data: curriculumData, isLoading } = useLectureCurriculum(lectureId);

  return {
    lectureId: curriculumData?.lectureId || 0,
    lectureVideoCount: curriculumData?.lectureVideoCount || 0,
    chapters: (curriculumData?.chapters.map((chapter: ChapterResponse) =>
      toChapterVM(chapter)
    ) || []) as VideoListData[],
    isLoading,
  };
};

export default SideMenu;
