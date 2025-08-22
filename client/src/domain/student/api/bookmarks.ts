import { createApi } from "@/shared/api/core/createApi";
import type { components } from "@/shared/types/openapi";
import {
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
  useInfiniteQuery,
} from "@tanstack/react-query";
import { getLecture, type LectureBannerResponse } from "@/shared/api/lectures";

/* Endpoint 정의 */
const bookmarksApi = createApi("/bookmarks");

/* Bookmark 관련 타입 정의 */
export type LectureBookmarkRequest =
  components["schemas"]["LectureBookmarkRequest"];
export type LectureBookmarkResponse =
  components["schemas"]["LectureBookmarkResponse"];
export type PageLectureBookmarkResponse =
  components["schemas"]["PageLectureBookmarkResponse"];
export type Pageable = components["schemas"]["Pageable"];

// 무한 스크롤 전체 응답 데이터
export interface InfiniteBookmarkResponse {
  pages: PageLectureBookmarkResponse[];
  pageParams: number[];
}

/* Lecture Bookmark */

// 내 북마크 목록 조회
const getMyBookmarks = (pageable: Pageable) =>
  bookmarksApi.get<PageLectureBookmarkResponse>("", pageable);

// 북마크 추가
const addBookmark = (data: LectureBookmarkRequest) =>
  bookmarksApi.post<LectureBookmarkResponse, LectureBookmarkRequest>("", data);

// 북마크 여부 확인
const checkBookmark = (lectureId: number) =>
  bookmarksApi.get<{ [key: string]: boolean }>(`/check/${lectureId}`);

// 북마크 삭제
const removeBookmarkByLectureId = (lectureId: number) =>
  bookmarksApi.del<void>(`/lecture/${lectureId}`);

// ========================
//   * bookmarks API 훅 *
// ========================
// 북마크 목록 조회
export const useBookmarks = (pageable: Pageable) => {
  return useQuery({
    queryKey: ["bookmarks", "list"],
    queryFn: () => getMyBookmarks(pageable),
    
  });
};

// 무한 스크롤용 북마크 조회
export const useInfiniteBookmarks = (size = 6) => {
  const bookmarksQuery = useInfiniteQuery({
    queryKey: ["bookmarks"],
    queryFn: ({ pageParam }) =>
      getMyBookmarks({
        page: pageParam,
        size,
      }),
    getNextPageParam: (nextPage) => {
      if (!nextPage.last && nextPage.number !== undefined) {
        return nextPage.number + 1;
      }
      return undefined;
    },
    initialPageParam: 0,
  });

  // 모든 페이지에서 lectureId 추출
  const allLectureIds =
    bookmarksQuery.data?.pages.flatMap(
      (page) => page.content?.map((bookmark) => bookmark.lectureId) || []
    ) || [];

  // 각 강의의 상세 정보 조회
  const lectureQueries = useQueries({
    queries: allLectureIds.map((lectureId) => ({
      queryKey: ["lecture", lectureId],
      queryFn: () => getLecture(lectureId),
      enabled: !!lectureId,
    })),
  });

  return {
    bookmarksQuery,
    lectureQueries,
    totalElements: bookmarksQuery.data?.pages?.[0]?.totalElements || 0,
    fetchNextPage: bookmarksQuery.fetchNextPage,
    hasNextPage: bookmarksQuery.hasNextPage,
    isFetchingNextPage: bookmarksQuery.isFetchingNextPage,
  };
};

// 북마크 추가
export const useAddBookmark = (lectureId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addBookmark,
    onMutate: async () => {
      await queryClient.cancelQueries({
        queryKey: ["bookmark-check", lectureId],
      });
      await queryClient.cancelQueries({
        queryKey: ["lecture", lectureId, "banner"],
      });

      const previousCheckData = queryClient.getQueryData<{
        [key: string]: boolean;
      }>(["bookmark-check", lectureId]);

      const previousBannerData =
        queryClient.getQueryData<LectureBookmarkResponse>([
          "lecture",
          lectureId,
          "banner",
        ]);

      // 북마크 여부 확인 데이터 업데이트
      queryClient.setQueryData<{ [key: string]: boolean }>(
        ["bookmark-check", lectureId],
        (oldData) => {
          if (!oldData) return oldData;
          return { ...oldData, isBookmarked: true };
        }
      );

      // 강의 배너 데이터 업데이트
      queryClient.setQueryData<LectureBannerResponse>(
        ["lecture", lectureId, "banner"],
        (oldData) => {
          if (!oldData) return oldData;
          return { ...oldData, bookMarkCount: oldData.bookMarkCount + 1 };
        }
      );

      return {
        previousCheckData,
        previousBannerData,
      };
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["bookmark-check", lectureId],
      });
      await queryClient.invalidateQueries({
        queryKey: ["lecture", lectureId, "banner"],
      });
    },
    onError: (_, _variables, context) => {
      if (context) {
        const { previousCheckData, previousBannerData } = context;

        queryClient.setQueryData<{ [key: string]: boolean }>(
          ["bookmark-check", lectureId],
          previousCheckData
        );
        queryClient.setQueryData<LectureBookmarkResponse>(
          ["lecture", lectureId, "banner"],
          previousBannerData
        );
      }
    },
  });
};

// 북마크 여부 확인
export const useCheckBookmark = (lectureId: number) => {
  return useQuery({
    queryKey: ["bookmark-check", lectureId],
    queryFn: () => checkBookmark(lectureId),
    enabled: !!lectureId,
  });
};

// 북마크 삭제
export const useRemoveBookmark = (lectureId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => removeBookmarkByLectureId(lectureId),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ["bookmarks"] });
      await queryClient.cancelQueries({
        queryKey: ["bookmark-check", lectureId],
      });
      await queryClient.cancelQueries({
        queryKey: ["lecture", lectureId, "banner"],
      });

      const previousBookmarksData = queryClient.getQueryData(["bookmarks"]);

      const previousCheckData = queryClient.getQueryData<{
        [key: string]: boolean;
      }>(["bookmark-check", lectureId]);

      const previousBannerData =
        queryClient.getQueryData<LectureBannerResponse>([
          "lecture",
          lectureId,
          "banner",
        ]);

      // 무한 스크롤 데이터 구조
      queryClient.setQueryData(
        ["bookmarks"],
        (oldData: InfiniteBookmarkResponse) => {
          if (!oldData?.pages) return oldData;

          return {
            ...oldData,
            pages: oldData.pages.map((page: PageLectureBookmarkResponse) => ({
              ...page,
              content:
                page.content?.filter(
                  (bookmark: LectureBookmarkResponse) =>
                    bookmark.lectureId !== lectureId
                ) || [],
              totalElements: Math.max(0, (page.totalElements || 1) - 1),
            })),
          };
        }
      );

      queryClient.setQueryData<{ [key: string]: boolean }>(
        ["bookmark-check", lectureId],
        (oldData) => {
          if (!oldData) return oldData;
          return { ...oldData, isBookmarked: false };
        }
      );

      queryClient.setQueryData<LectureBannerResponse>(
        ["lecture", lectureId, "banner"],
        (oldData) => {
          if (!oldData) return oldData;
          return { ...oldData, bookMarkCount: oldData.bookMarkCount - 1 };
        }
      );

      return {
        previousBookmarksData,
        previousCheckData,
        previousBannerData,
      };
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["bookmarks"] });
      await queryClient.invalidateQueries({
        queryKey: ["bookmark-check", lectureId],
      });
      await queryClient.invalidateQueries({
        queryKey: ["lecture", lectureId, "banner"],
      });
    },
    onError: (_, _variables, context) => {
      if (context) {
        const { previousBookmarksData, previousCheckData, previousBannerData } =
          context;

        queryClient.setQueryData(["bookmarks"], previousBookmarksData);
        queryClient.setQueryData<{ [key: string]: boolean }>(
          ["bookmark-check", lectureId],
          previousCheckData
        );
        queryClient.setQueryData<LectureBannerResponse>(
          ["lecture", lectureId, "banner"],
          previousBannerData
        );
      }
    },
  });
};
