import VideoList from "@/domain/student/component/video/VideoList";

import type {
  ChapterResponse,
  VideoResponse,
} from "@/domain/instructor/page/course/VideoUploadPage";
import { useLectureCurriculum } from "@/shared/api/lectures";
import {
  useVideoProgressByLectureId,
  type VideoProgressResponse,
} from "@/domain/student/api/videos";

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

const CourseDetailVideoListPage = () => {
  const { chapters } = useCombinedVideoData(1);
  console.log("chapters", chapters);

  let globalVideoIndex = 0;

  return (
    <div className="flex w-full flex-col gap-[1.5rem]">
      {chapters.map((content) => {
        const startIndex = globalVideoIndex + 1;
        globalVideoIndex =
          globalVideoIndex + (content.videos?.length || 0) || 0;

        return (
          <VideoList
            key={content.contentsId}
            content={content}
            startIndex={startIndex}
          />
        );
      })}
    </div>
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
  })),
});

const toProgressVM = (progress: VideoProgressResponse) => ({
  videoId: progress.videoId,
  watchedTime: progress.playedTime || 0,
  lastWatchedAt: progress.lastWatchedAt
    ? new Date(progress.lastWatchedAt)
    : null,
});

const useCurriculumData = (lectureId: number) => {
  const { data: curriculumData, isLoading } = useLectureCurriculum(lectureId);
  console.log("curriculumData", curriculumData);
  return {
    lectureId: curriculumData?.lectureId || 0,
    lectureVideoCount: curriculumData?.lectureVideoCount || 0,
    chapters: (curriculumData?.chapters.map((chapter: ChapterResponse) =>
      toChapterVM(chapter)
    ) || []) as VideoListData[],
    isLoading,
  };
};

const useVideoProgressData = (lectureId: number) => {
  const { data: videoProgressData } = useVideoProgressByLectureId(lectureId);

  return {
    progressMap:
      videoProgressData?.reduce(
        (acc, progress) => {
          acc[progress.videoId] = toProgressVM(progress);
          return acc;
        },
        {} as Record<number, ReturnType<typeof toProgressVM>>
      ) || {},
    isLoading: !videoProgressData,
  };
};

const useCombinedVideoData = (lectureId: number) => {
  const { chapters, isLoading: curriculumLoading } =
    useCurriculumData(lectureId);
  const { progressMap, isLoading: progressLoading } =
    useVideoProgressData(lectureId);

  const combinedChapters = chapters.map((chapter) => ({
    ...chapter,
    videos: chapter.videos?.map((video) => {
      const progress = progressMap[video.id];
      const watchedTime = progress?.watchedTime || 0;
      const isCompleted = watchedTime >= video.duration;

      return {
        ...video,
        watchedTime,
        isCompleted,
      };
    }),
    // 챕터별 완료 통계 계산
    completedVideos:
      chapter.videos?.filter((video) => {
        const progress = progressMap[video.id];
        const watchedTime = progress?.watchedTime || 0;
        return watchedTime >= video.duration;
      }).length || 0,
    totalVideos: chapter.videos?.length || 0,
  }));

  // 전체 완료 통계 계산
  const totalVideos = combinedChapters.reduce(
    (sum, chapter) => sum + (chapter.totalVideos || 0),
    0
  );
  const completedVideos = combinedChapters.reduce(
    (sum, chapter) => sum + (chapter.completedVideos || 0),
    0
  );

  return {
    chapters: combinedChapters,
    totalVideos,
    completedVideos,
    isLoading: curriculumLoading || progressLoading,
  };
};
export default CourseDetailVideoListPage;
