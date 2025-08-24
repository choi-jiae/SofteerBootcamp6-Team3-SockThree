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

  const PAGE_SIZE = 6;

  const { data, fetchNextPage, hasNextPage } = useInfiniteQuery({
    queryKey: ["searchLectures", filters],
    initialPageParam: 0,
    queryFn: async ({ pageParam }) => {
      const res = await getSearchLectures(
        { page: pageParam as number, size: PAGE_SIZE },
        filters
      );
      return res;
    },
    getNextPageParam: (last) => {
      const next = last.pageable?.pageNumber + 1;
      return next < last.totalPages ? next : undefined;
    },
  });

  const results = data?.pages.flatMap((page) => page.content) || [];

  const handleFilterChange = (newFilter: FilterState) => {
    setSearchParams(
      serializeFilterState<FilterState>(newFilter, ["subCategories"]),
      { replace: true }
    );
  };

  return (
    <div
      id="search-container"
      className="scrollbar-hide b relative mt-[4rem] flex h-[calc(100vh-4rem)] w-full flex-col gap-[2rem] overflow-scroll"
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

      {/*  검색 결과 보여주는 영역 */}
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
        {hasNextPage && <button onClick={() => fetchNextPage()}>더보기</button>}
      </div>
    </div>
  );
};

export default SearchResultPage;
