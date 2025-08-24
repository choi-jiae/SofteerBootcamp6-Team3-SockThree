import SearchBar from "@/domain/student/component/search/SearchBar.tsx";
import FilterBar from "@/domain/student/component/search/FilterBar.tsx";
import {
  useLocation,
  useNavigate,
  useNavigationType,
  useSearchParams,
} from "react-router";
import SortBar from "@/domain/student/component/search/SortBar.tsx";
import {
  parseFilterState,
  serializeFilterState,
} from "@/shared/utils/filterQuery.ts";
import { getSearchLectures } from "@/domain/student/api/lectures.ts";
import { useInfiniteQuery } from "@tanstack/react-query";
import CourseDetailGridItem from "@/shared/components/course/CourseDetailGridItem.tsx";
import { isBeforeDay } from "@/shared/utils/dateUtils.ts";
import { useInView } from "react-intersection-observer";
import { useEffect, useRef } from "react";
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
  const navType = useNavigationType();

  // 강의 카드 클릭 시 상세 페이지로 이동
  const onClickCard = (lectureId?: number) => {
    if (containerRef.current) {
      sessionStorage.setItem(
        "searchContainerScroll",
        containerRef.current.scrollTop.toString()
      );
    }
    navigate(`/course/${lectureId}`);
  };

  // 스크롤 복원
  const containerRef = useRef<HTMLDivElement | null>(null);
  const location = useLocation();

  useEffect(() => {
    const savedScroll = sessionStorage.getItem("searchContainerScroll");
    // 뒤로가기인 경우에만 복원
    if (containerRef.current && savedScroll && navType === "POP") {
      containerRef.current.scrollTop = parseInt(savedScroll);
    }
  }, [navType]);

  useEffect(() => {
    return () => {
      if (containerRef.current) {
        sessionStorage.setItem(
          "searchContainerScroll",
          containerRef.current.scrollTop.toString()
        );
      }
    };
  }, [location, navType]);

  // 필터 상태를 URLSearchParams에서 파싱
  const filters: FilterState = parseFilterState<FilterState>(searchParams, [
    "subCategories",
  ]);

  // 필터 상태 변경 핸들러
  const handleFilterChange = (newFilter: FilterState) => {
    setSearchParams(
      serializeFilterState<FilterState>(newFilter, ["subCategories"]),
      { replace: true }
    );
  };

  // 무한 스크롤을 위한 useInfiniteQuery
  const PAGE_SIZE = 6; // 한 페이지에 불러올 아이템 수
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

  // 무한 스크롤 감지를 위한 useInView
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
      ref={containerRef}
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
            onClick={() => {
              onClickCard(lecture?.LectureId);
            }}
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
