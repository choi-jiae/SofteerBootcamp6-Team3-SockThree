import SearchBar from "@/domain/student/component/search/SearchBar";
import FilterBar from "@/domain/student/component/search/FilterBar";
import { useNavigate, useSearchParams } from "react-router";
import SortBar from "@/domain/student/component/search/SortBar";
import {
  parseFilterState,
  serializeFilterState,
} from "@/shared/utils/filterQuery";
import { getSearchLectures } from "@/domain/student/api/lectures.ts";
import { useInfiniteQuery } from "@tanstack/react-query";
import CourseDetailGridItem from "@/shared/components/course/CourseDetailGridItem.tsx";
import { isBeforeDay } from "@/shared/utils/dateUtils.ts";
import { useInView } from "react-intersection-observer";
import { useEffect } from "react";
import TopButton from "@/domain/student/component/search/TopButton.tsx";

export type FilterState = {
  query?: string;
  category?: string;
  subCategories: string[];
  sort?: string;
};

const SearchResultPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const filters: FilterState = parseFilterState<FilterState>(searchParams, [
    "subCategories",
  ]);

  const PAGE_SIZE = 3;

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteQuery({
      queryKey: ["searchLectures", filters],
      initialPageParam: 0,
      queryFn: async ({ pageParam }) => {
        return await getSearchLectures(
          { page: pageParam as number, size: PAGE_SIZE },
          filters
        );
      },
      getNextPageParam: (lastPage) => {
        if (lastPage.number === undefined || lastPage.number === null)
          return undefined;
        return lastPage.last ? undefined : lastPage.number + 1;
      },
    });

  const results = data?.pages.flatMap((page) => page.content) || [];

  const handleFilterChange = (newFilter: FilterState) => {
    setSearchParams(
      serializeFilterState<FilterState>(newFilter, ["subCategories"]),
      { replace: true }
    );
  };

  const { ref, inView } = useInView({
    root: document.getElementById("search-container") ?? null,
    rootMargin: "0px 0px 400px 0px",
    threshold: 0.5,
  });

  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);

  return (
    <div
      id="search-container"
      className="scrollbar-hide relative mt-[4rem] ml-[1rem] flex h-[calc(100vh-4rem)] w-full flex-col gap-[2rem] overflow-scroll"
    >
      <SearchBar
        value={filters.query || ""}
        onChange={(q) => handleFilterChange({ ...filters, query: q })}
      />

      <div className="flex max-w-[1300px] justify-between">
        <FilterBar filterState={filters} onFilterChange={handleFilterChange} />
        <SortBar
          value={filters.sort || ""}
          onSortChange={(sort) =>
            handleFilterChange({ ...filters, sort: sort })
          }
        />
      </div>

      <div className="grid max-w-[1300px] grid-cols-3 gap-[2.125rem]">
        {results.map((lecture) => (
          <CourseDetailGridItem
            courseId={lecture?.LectureId}
            key={lecture?.LectureId}
            imageUrl={lecture?.presignedImageURL}
            teacherName={lecture?.teacherName}
            title={lecture?.lectureName}
            days={lecture?.uploadDateList}
            rating={lecture?.averageRating}
            reviews={lecture?.reviewCount}
            price={lecture?.fee}
            isEnded={isBeforeDay(lecture?.endDate)}
            onClick={() => navigate(`/course/${lecture?.LectureId}`)}
          />
        ))}
        {hasNextPage && (
          <div
            ref={ref}
            className="col-span-3 flex w-full items-center justify-center bg-bg py-[50px]"
          ></div>
        )}
      </div>
      <TopButton targetId="search-container" threshold={240} />
      {/* 하단 여백 */}
      <div className="min-h-[7rem] w-full bg-bg"></div>
    </div>
  );
};

export default SearchResultPage;
