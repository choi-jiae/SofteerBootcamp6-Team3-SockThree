import CourseDetailGridItem from "@/shared/components/course/CourseDetailGridItem";

import { useNavigate } from "react-router";
import type { CourseWithDetail } from "@/shared/types/courseCard";
import CourseCardGrid from "@/shared/components/course/CourseCardGrid";
import { useInfiniteBookmarks } from "@/domain/student/api/bookmarks";
import type { LectureResponse } from "@/shared/api/lectures";
import { isAfterDay } from "@/shared/utils/dateUtils";
import { useRef } from "react";
import { useInterSectionObserver } from "@/shared/hook/useInterSectionObserver";
import { useMyInfo } from "@/domain/student/api/students";

const HeartPage = () => {
  const navigate = useNavigate();
  const { data: myInfoData } = useMyInfo();

  const {
    courseDetailData,
    totalBookmarks,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useHeartPageData();

  const loadMoreDiv = useRef<HTMLDivElement>(null);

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

  const renderCourseCards = (course: CourseWithDetail) => (
    <CourseDetailGridItem
      key={course.courseId}
      courseId={course.courseId}
      imageUrl={course.imageUrl}
      teacherName={course.teacherName}
      title={course.title}
      rating={course.rating}
      reviews={course.reviews}
      price={course.price}
      days={course.days}
      isEnded={course.isEnded}
      isHearted={true}
      onClick={() => handleCardClick(course.courseId)}
    />
  );

  // Handle loading and error states
  if (isLoading) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <span className="typo-body-1 text-gray-600">로딩 중...</span>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <span className="typo-body-1 text-gray-600">
          데이터를 불러오는 중 오류가 발생했습니다.
        </span>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full flex-col items-start gap-[1.25rem] overflow-auto pr-[3.0625rem] pb-[4.625rem] pl-[2.8125rem]">
      <div className="sticky top-0 z-30 flex w-full flex-col items-start gap-[1.25rem] bg-gradient-to-b from-bg from-85% to-transparent to-100% pt-[4.625rem] pb-[1.875rem]">
        <div className="flex w-full flex-row items-center gap-[2.25rem]">
          <span className="typo-title-0">
            {myInfoData?.name}님의 찜 목록이에요
          </span>
        </div>
        <span className="typo-title-6 text-gray-600">
          총 {totalBookmarks}개
        </span>
      </div>
      <CourseCardGrid
        data={courseDetailData}
        renderCard={renderCourseCards}
        emptyMessage="찜한 강좌가 없습니다."
      />
      {!isFetchingNextPage && hasNextPage && (
        <div ref={loadMoreDiv} className="h-9 bg-amber-500" />
      )}
    </div>
  );
};

export default HeartPage;

// 데이터 관련 로직
const toCourseDetailVM = (lecture: LectureResponse): CourseWithDetail => {
  return {
    courseId: lecture.id,
    imageUrl: lecture.imageURL,
    teacherName: "홍길동", // @TODO: api 수정 시 서버 값으로 변경
    title: lecture.name,
    days: ["수", "목"], // @TODO: api 수정 시 서버 값으로 변경
    isEnded: isAfterDay(lecture.startDate),
    isHearted: true,
    rating: 4.5, // @TODO: api 수정 시 서버 값으로 변경
    reviews: 120, // @TODO: api 수정 시 서버 값으로 변경
    price: lecture.fee,
    isHeartButton: true,
  };
};

export const useHeartPageData = () => {
  const {
    bookmarksQuery,
    lectureQueries,
    totalElements,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteBookmarks(6);

  const lectureData = lectureQueries.map((result) => result.data);

  const courseDetailData = lectureData
    .filter((lecture): lecture is LectureResponse => lecture != null)
    .map(toCourseDetailVM);

  return {
    courseDetailData,
    totalBookmarks: totalElements,
    isLoading: bookmarksQuery.isLoading,
    isError: bookmarksQuery.isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  };
};
