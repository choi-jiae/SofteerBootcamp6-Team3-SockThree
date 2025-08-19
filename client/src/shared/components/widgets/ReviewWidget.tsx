import Button from "@/shared/components/Button";
import StarIcon from "@/assets/icons/default/yellow-star.svg?react";
import GradationChip from "@/shared/components/GradationChip";
import type { ReviewWidgetResponse } from "@/shared/api/lectures";
import { ratioToPercent } from "@/shared/utils/numberUtils";

interface ReviewWidgetsProps extends ReviewWidgetResponse {
  size: "small" | "large";
  onMoreClick?: () => void;
  onWriteClick?: () => void;
  avgRating?: number;
  ratingCount?: number;
}

const ReviewWidgets = ({
  size,
  topReviews,
  onWriteClick,
  onMoreClick,
  avgRating = 5.5,
  ratingCount = 1111,
}: ReviewWidgetsProps) => {
  if (size === "small") {
    const item = topReviews[0];
    return (
      <SmallReviewWidgets
        item={item}
        onMoreClick={onMoreClick}
        onWriteClick={onWriteClick}
        avgRating={avgRating}
        ratingCount={ratingCount}
      />
    );
  }

  if (size === "large") {
    const list = topReviews.slice(0, 3);
    return (
      <LargeReviewWidgets
        topReviews={list}
        onMoreClick={onMoreClick}
        onWriteClick={onWriteClick}
        avgRating={avgRating}
        ratingCount={ratingCount}
      />
    );
  }

  return null;
};

export default ReviewWidgets;

const SmallReviewWidgets = ({
  item,
  onMoreClick,
  onWriteClick,
  avgRating,
  ratingCount,
}: {
  item: ReviewWidgetResponse["topReviews"][0];
  onMoreClick?: () => void;
  onWriteClick?: () => void;
  avgRating: number;
  ratingCount: number;
}) => {
  return (
    <div className="flex h-[20.5rem] w-[20.5rem] flex-col items-center justify-center gap-[1rem] rounded-[1.25rem] bg-white p-[1.5rem]">
      {/* 헤더 */}
      <Header
        title="리뷰"
        subtitle="베스트 리뷰"
        averageRating={avgRating}
        ratingCount={ratingCount}
      />

      {/* 카드 */}
      {item ? (
        <ReviewCard
          author={item.studentName}
          rating={item.rating}
          text={item.content}
          verifiedPercent={ratioToPercent(item.studentReviewRatio)}
        />
      ) : (
        <div className="typo-body-6 flex h-full w-full items-center justify-center text-gray-500">
          아직 리뷰가 없습니다.
        </div>
      )}

      <div className="flex w-full justify-end">
        <button
          type="button"
          onClick={onMoreClick}
          className="typo-label-4 cursor-pointer px-2 text-gray-500 hover:text-main-500"
        >
          더보기 &gt;
        </button>
      </div>
      <Button
        className="w-full"
        variant="outline"
        size="lgFlexible"
        onClick={onWriteClick}
      >
        리뷰 작성하기
      </Button>
    </div>
  );
};

const LargeReviewWidgets = ({
  topReviews,
  onMoreClick,
  onWriteClick,
  avgRating = 5.5,
  ratingCount = 1111,
}: ReviewWidgetResponse & {
  onMoreClick?: () => void;
  onWriteClick?: () => void;
  avgRating?: number;
  ratingCount?: number;
}) => {
  return (
    <div className="flex h-[20.5rem] w-[63.5rem] flex-col gap-[1rem] rounded-[1.25rem] bg-white p-[1.5rem]">
      {/* 헤더 */}
      <Header
        title="리뷰"
        subtitle="베스트 리뷰"
        averageRating={avgRating}
        ratingCount={ratingCount}
      />

      {topReviews.length > 0 ? (
        <div className="grid grid-cols-3 gap-[1rem]">
          {topReviews.slice(0, 3).map((r) => (
            <ReviewCard
              key={r.reviewId}
              author={r.studentName}
              rating={r.rating}
              text={r.content}
              verifiedPercent={ratioToPercent(r.studentReviewRatio)}
            />
          ))}
        </div>
      ) : (
        <div className="typo-body-6 flex h-full w-full items-center justify-center text-gray-500">
          아직 리뷰가 없습니다.
        </div>
      )}

      <div className="flex w-full justify-end">
        <button
          type="button"
          onClick={onMoreClick}
          className="typo-label-4 cursor-pointer px-2 text-gray-500 hover:text-main-500"
        >
          더보기 &gt;
        </button>
      </div>

      <Button variant="outline" size="lgFlexible" onClick={onWriteClick}>
        리뷰 작성하기
      </Button>
    </div>
  );
};

const Header = ({
  title,
  subtitle,
  averageRating,
  ratingCount,
}: {
  title: string;
  subtitle: string;
  averageRating: number;
  ratingCount: number;
}) => {
  return (
    <div className="flex w-full items-start justify-between">
      <div className="flex flex-col gap-[1rem]">
        <span className="typo-title-6 text-gray-900">{title}</span>
        <span className="typo-label-4 text-gray-500">{subtitle}</span>
      </div>
      <div className="flex items-center gap-[0.25rem]">
        <span className="typo-label-4 text-gray-500">평균 평점</span>
        <StarIcon className="h-[1rem] w-[1rem] text-amber-400" />
        <span className="typo-label-0 text-gray-900">{averageRating}</span>
        <span className="typo-label-4 text-gray-500">({ratingCount})</span>
      </div>
    </div>
  );
};

const ReviewCard = ({
  author,
  rating,
  text,
  verifiedPercent,
}: {
  author: string;
  rating: number; // 0~5 (0.5 단위 지원)
  text: string;
  verifiedPercent: string;
}) => {
  return (
    <div className="rounded-[0.75rem] border border-gray-300 bg-white p-[0.75rem]">
      {/* 상단: 작성자 / 별점 / 칩 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-[0.375rem]">
          <span className="typo-label-3 text-gray-900">{author}</span>
          <StarRating value={rating} />
          <span className="typo-label-4 text-gray-500">
            {rating.toFixed(1)}
          </span>
        </div>
        <GradationChip>
          <div className="typo-label-4 flex gap-[0.25rem] text-gray-600">
            <span className="typo-label-3 text-gray-900">
              {verifiedPercent}
            </span>
            <span>수강</span>
          </div>
        </GradationChip>
      </div>

      {/* 본문 */}
      <p className="typo-body-6 mt-[0.5rem] line-clamp-2 text-gray-700">
        {text}
      </p>
    </div>
  );
};

const StarRating = ({ value }: { value: number }) => {
  // 안전 범위 보정
  const v = Math.max(0, Math.min(5, value ?? 0));

  return (
    <span
      className="inline-flex items-center gap-[2px]"
      aria-label={`별점 ${v}점 (5점 만점)`}
    >
      {Array.from({ length: 5 }).map((_, i) => {
        // 현재 칸의 채움 비율(0~100)
        const fill = Math.max(0, Math.min(100, (v - i) * 100));
        // 1칸을 넘어가면 100, 음수면 0으로 자동 보정
        const pct = fill >= 100 ? 100 : fill <= 0 ? 0 : fill;

        return (
          <span
            key={i}
            className="relative inline-block h-[0.875rem] w-[0.875rem]"
            aria-hidden="true"
          >
            <StarIcon className="absolute inset-0 h-[0.875rem] w-[0.875rem] text-amber-400 opacity-30" />
            <span
              className="absolute inset-0 overflow-hidden"
              style={{ width: `${pct}` }}
            >
              <StarIcon className="h-[0.875rem] w-[0.875rem] text-amber-400" />
            </span>
          </span>
        );
      })}
    </span>
  );
};
