import VideoList from "@/domain/student/component/video/VideoList";

import type {
  ChapterResponse,
  VideoResponse,
} from "@/domain/instructor/page/course/VideoUploadPage";
import { useLecture, useLectureCurriculum } from "@/shared/api/lectures";
import {
  useVideoProgressByLectureId,
  type VideoProgressResponse,
} from "@/domain/student/api/videos";

import type { VideoListData } from "@/domain/student/component/video/VideoList";
import { useNumberParams } from "@/shared/hook/useNumberParams";
import { useCheckEnrollment } from "@/domain/student/api/enrollments";
import { isBeforeDay } from "@/shared/utils/dateUtils";

const CourseDetailVideoListPage = () => {
  const { courseId } = useNumberParams(["courseId"]);
  const { chapters, publishedVideos } = useCombinedVideoData(courseId!);
  const { data: checkEnrollment } = useCheckEnrollment(courseId!);
  const { data: lectureData } = useLecture(courseId!);

  return (
    <>
      {publishedVideos === 0 ? (
        <p className="col-span-2 mt-[50px] text-center text-gray-500">
          아직 업로드된 강의가 없습니다.
        </p>
      ) : (
        <div className="flex w-full flex-col gap-[1.5rem]">
          <>
            {!checkEnrollment?.isEnrolled && (
              <p className="typo-body-5 mb-[0.75rem] text-gray-600">
                강좌 수강생만 강의를 시청할 수 있어요.
              </p>
            )}
          </>
          <>
            {isBeforeDay(lectureData?.endDate) && (
              <p className="typo-body-5 mb-[0.75rem] text-gray-600">
                강좌가 종료되어 더 이상 강의를 시청할 수 없어요.
              </p>
            )}
          </>

          {chapters.map((content) => {
            return <VideoList key={content.contentsId} content={content} />;
          })}
        </div>
      )}
    </>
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
    releasedDate: new Date(video.videoPublicationDate),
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
      const isPublished = !isBeforeDay(new Date(), video.releasedDate);
      return {
        ...video,
        watchedTime,
        isCompleted,
        isPublished,
      };
    }),
    // 챕터별 완료 통계 계산
    completedVideos:
      chapter.videos?.filter((video) => {
        const progress = progressMap[video.id];
        const watchedTime = progress?.watchedTime || 0;
        return watchedTime >= video.duration;
      }).length || 0,
    publishedVideos:
      chapter.videos?.filter(
        (video) => !isBeforeDay(new Date(), video.releasedDate)
      ).length || 0,
  }));

  // 전체 공개된 비디오 개수 계산
  const publishedVideos = combinedChapters.reduce(
    (sum, chapter) =>
      sum + (chapter.videos?.filter((video) => video.isPublished).length || 0),
    0
  );
  const completedVideos = combinedChapters.reduce(
    (sum, chapter) => sum + (chapter.completedVideos || 0),
    0
  );

  return {
    chapters: combinedChapters,
    publishedVideos,
    completedVideos,
    isLoading: curriculumLoading || progressLoading,
  };
};
export default CourseDetailVideoListPage;
