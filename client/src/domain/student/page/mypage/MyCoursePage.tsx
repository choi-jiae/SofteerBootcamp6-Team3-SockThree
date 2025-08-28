import CourseProgressGridItem from "@/domain/student/component/mypage/CourseProgressGridItem";
import CourseCardGrid from "@/shared/components/course/grid/CourseCardGrid";
import InfoChip from "@/shared/components/InfoChip";

import { useNavigate } from "react-router";
import type { CourseWithProgress } from "@/shared/types/courseCard";
import {
  useEnrollmentCount,
  useInfiniteEnrollments,
} from "@/domain/student/api/enrollments";
import { useInterSectionObserver } from "@/shared/hook/useInterSectionObserver";
import { isBeforeDay } from "@/shared/utils/dateUtils";
import { useRef } from "react";
import { useMyInfo } from "@/domain/student/api/students";
import type { LectureSimpleCardResponse } from "@/domain/instructor/api/lectures";

const MyCoursePage = () => {
  const navigate = useNavigate();
  const { data: myInfoData } = useMyInfo();
  const { data: enrollmentCountData } = useEnrollmentCount();
  const enrollmentCount = enrollmentCountData?.enrollmentCount;
  const loadMoreDiv = useRef<HTMLDivElement>(null);

  // 실제 API 데이터 사용
  const {
    courseDetailData,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useMyCoursePageData();

  const infoChipText =
    enrollmentCount === 0
      ? `${myInfoData?.name}님은 아직 수강한 강의가 없어요`
      : `${myInfoData?.name}님은 ${enrollmentCount}개의 강좌를 수강하셨네요!`;

  useInterSectionObserver({
    ref: loadMoreDiv,
    onIntersect: () => {
      fetchNextPage();
    },
    threshold: 0.3,
    enabled: hasNextPage && !isFetchingNextPage,
  });

  const handleCardClick = (id: number) => {
    navigate(`/course/${id}`);
  };

  const renderCourseCards = (course: CourseWithProgress) => (
    <CourseProgressGridItem
      key={course.courseId}
      imageUrl={course.imageUrl}
      teacherName={course.teacherName}
      title={course.title}
      days={course.days}
      currentVideo={course.currentVideo}
      maxVideo={course.maxVideo}
      isEnded={course.isEnded}
      onClick={() => handleCardClick(course.courseId)}
    />
  );

  if (isLoading) {
    return <div>로딩 중...</div>;
  }

  if (isError) {
    return <div>오류가 발생했습니다.</div>;
  }

  return (
    <div className="flex h-full w-full flex-col items-start gap-[1.25rem] overflow-auto pr-[3.0625rem] pb-[4.625rem] pl-[2.8125rem]">
      <div className="sticky top-0 z-30 flex w-full flex-col items-start gap-[1.25rem] bg-gradient-to-b from-bg from-85% to-transparent pt-[4.625rem] pb-[1.875rem]">
        <div className="flex w-full flex-row items-center gap-[2.25rem]">
          <span className="typo-title-0">내 강좌 리스트</span>
          <InfoChip text={infoChipText} />
        </div>
        <span className="typo-title-6 text-gray-600">
          총 {enrollmentCount}건
        </span>
      </div>
      <CourseCardGrid
        data={courseDetailData}
        renderCard={renderCourseCards}
        emptyMessage="현재 수강 중인 강좌가 없습니다."
      />
      {!isFetchingNextPage && hasNextPage && (
        <div ref={loadMoreDiv} className="h-4 w-full" />
      )}
    </div>
  );
};

const toCourseDetailVM = (
  lecture: LectureSimpleCardResponse
): CourseWithProgress => {
  return {
    courseId: lecture.LectureId,
    imageUrl: lecture.presignedImageURL,
    teacherName: lecture.teacherName,
    title: lecture.lectureName,
    days: lecture.uploadDateList,
    isEnded: isBeforeDay(lecture.endDate),
  };
};

const useMyCoursePageData = () => {
  const {
    enrollmentsQuery,
    lectureCurriculumQueries,
    videoProgressQueries,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteEnrollments(6);

  const lectureData =
    enrollmentsQuery.data?.pages.flatMap((page) => page.content) || [];

  // videoProgressQueries와 lectureCurriculumQueries 데이터를 조합해서 각 강의별 진행률 계산
  const courseProgressData = lectureData
    .map((lecture, index) => {
      if (!lecture) return null;

      const curriculumQuery = lectureCurriculumQueries[index];
      const videoProgressQuery = videoProgressQueries[index];

      // 쿼리가 아직 로딩 중이거나 에러가 발생한 경우 기본값 사용
      const curriculumData = curriculumQuery?.data;
      const videoProgressData = videoProgressQuery?.data;

      const publishedVideos = curriculumData?.chapters.reduce(
        (sum, chapter) =>
          sum +
          (chapter.videos?.filter(
            (video) => !isBeforeDay(new Date(), video.videoPublicationDate)
          ).length || 0),
        0
      );

      // 완료된 비디오 개수 계산
      let completedVideos = 0;

      if (
        curriculumData?.chapters &&
        Array.isArray(curriculumData.chapters) &&
        videoProgressData &&
        Array.isArray(videoProgressData)
      ) {
        curriculumData.chapters.forEach((chapter) => {
          if (chapter.videos && Array.isArray(chapter.videos)) {
            chapter.videos.forEach((video) => {
              const progress = videoProgressData.find(
                (progressItem) => progressItem?.videoId === video?.videoId
              );

              if (progress && video?.videoDuration !== undefined) {
                const watchedTime = progress.playedTime || 0;
                const isCompleted = watchedTime >= video.videoDuration;
                if (isCompleted) {
                  completedVideos++;
                }
              }
            });
          }
        });
      }

      return {
        LectureId: lecture.LectureId,
        lecture,
        currentVideo: completedVideos,
        maxVideo: publishedVideos || 0,
      };
    })
    .filter(Boolean); // null 값 제거

  // CourseWithProgress 타입에 맞게 변환
  const courseDetailData: CourseWithProgress[] = courseProgressData
    .map((progressData) => {
      if (!progressData?.lecture) return null;

      const courseDetail = toCourseDetailVM(progressData.lecture);

      return {
        ...courseDetail,
        currentVideo: progressData.currentVideo,
        maxVideo: progressData.maxVideo,
      };
    })
    .filter(Boolean) as CourseWithProgress[];

  return {
    courseDetailData,
    isLoading: enrollmentsQuery.isLoading,
    isError: enrollmentsQuery.isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  };
};

export default MyCoursePage;
