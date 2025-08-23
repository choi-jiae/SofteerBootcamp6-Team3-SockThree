import SearchBar from "@/domain/student/component/search/SearchBar";
import FilterBar from "@/domain/student/component/search/FilterBar";
import { useNavigate, useSearchParams } from "react-router";
import SortBar from "@/domain/student/component/search/SortBar";
import CourseDetailGridItem from "@/shared/components/course/CourseDetailGridItem";
import {
  parseFilterState,
  serializeFilterState,
} from "@/shared/utils/filterQuery";
import { useHeartPageData } from "@/domain/student/page/mypage/HeartPage";
import { useRef } from "react";
import { useInterSectionObserver } from "@/shared/hook/useInterSectionObserver";
import type { CourseWithDetail } from "@/shared/types/courseCard";
import CourseCardGrid from "@/shared/components/course/CourseCardGrid";

export type FilterState = {
  query?: string;
  category?: string;
  subCategories: string[];
  sort?: string;
};

const SearchResultPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  // 임시로 북마크 데이터 사용
  const { courseDetailData, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useHeartPageData();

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

  const filterState: FilterState = parseFilterState<FilterState>(searchParams, [
    "subCategories",
  ]);

  const handleFilterChange = (newFilter: FilterState) => {
    setSearchParams(
      serializeFilterState<FilterState>(newFilter, ["subCategories"]),
      { replace: true }
    );
  };

  return (
    <div className="mt-[4rem] flex w-full max-w-[1290px] flex-col gap-[2rem] overflow-scroll">
      <SearchBar
        value={filterState.query || ""}
        onChange={(q) => handleFilterChange({ ...filterState, query: q })}
      />

      <div className="flex justify-between">
        <FilterBar
          filterState={filterState}
          onFilterChange={handleFilterChange}
        />
        <SortBar
          value={filterState.sort || ""}
          onSortChange={(sort) =>
            handleFilterChange({ ...filterState, sort: sort })
          }
        />
      </div>
      {/*    검색 결과 */}
      <CourseCardGrid
        data={courseDetailData}
        renderCard={renderCourseCards}
        emptyMessage="검색 결과가 없습니다."
      />
      {!isFetchingNextPage && hasNextPage && (
        <div
          ref={loadMoreDiv}
          className="flex h-[3rem] w-full items-center justify-center"
        />
      )}
    </div>
  );
};

export default SearchResultPage;
