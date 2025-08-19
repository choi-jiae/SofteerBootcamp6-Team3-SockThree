import ReviewItem from "@/shared/components/review/ReviewItem";
import { useInfiniteQuery } from "@tanstack/react-query";
import { getReviewsByLecture } from "@/shared/api/reviews";
import { useNumberParams } from "@/shared/hook/useNumberParams";

const ReviewList = () => {
  const { courseId: lectureId } = useNumberParams(["courseId"]);

  const PAGE_SIZE = 4;

  const { data, fetchNextPage, hasNextPage } = useInfiniteQuery({
    queryKey: ["reviews", lectureId],
    queryFn: ({ pageParam = 0 }) =>
      getReviewsByLecture(lectureId ?? 0, {
        page: pageParam,
        size: PAGE_SIZE,
      }),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => {
      if (lastPage.number === undefined || lastPage.number === null)
        return undefined;
      return lastPage.last ? undefined : lastPage.number + 1;
    },
  });

  const reviews = data?.pages?.flatMap((page) => page.content || []) || [];
  return (
    <>
      <div className="grid grid-cols-2 gap-[1rem]">
        {reviews.length === 0 && (
          <div className="col-span-2 mt-[50px] text-center text-gray-500">
            아직 리뷰가 없습니다.
          </div>
        )}
        {reviews &&
          reviews?.map((review) => <ReviewItem key={review.id} {...review} />)}
      </div>
      {hasNextPage && (
        <button
          className="typo-label-3 mx-auto my-[20px] w-fit cursor-pointer rounded-full border border-main-300 bg-white px-[1rem] py-[0.7rem]"
          onClick={() => fetchNextPage()}
        >
          더보기
        </button>
      )}
    </>
  );
};

export default ReviewList;
