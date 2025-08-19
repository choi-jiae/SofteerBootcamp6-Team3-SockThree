import {
  useCreateReview,
  useUpdateReview,
} from "@/domain/student/api/reviews.ts";
import { useState } from "react";
import { clsx } from "clsx";
import StarIcon from "@/assets/icons/default/yellow-star.svg?react";
import { useNumberParams } from "@/shared/hook/useNumberParams.ts";

const ReviewForm = () => {
  const lectureId = useNumberParams("courseId");

  //onSubmit,onUpdate <- reactQuery에서 각각 리턴할 함수명으로
  const { mutate: onSubmit } = useCreateReview();
  const { mutate: onUpdate } = useUpdateReview();

  const existingReview = {
    id: 1,
    content: "정말 좋은 강의였습니다!",
    rating: 4.5,
    // lectureId: 1,
    lectureTitle: "Java 기초 강의",
    studentId: 1,
    studentName: "홍길동",
    createdDt: "2024-01-01T10:00:00",
    updatedDt: "2024-01-01T10:00:00",
  };

  const [comment, setComment] = useState(existingReview.content || "");
  const [rating, setRating] = useState(existingReview.rating || 0);
  const [isEditMode, setIsEditMode] = useState(false);

  const handleEditClick = () => {
    setRating(existingReview.rating);
    setComment(existingReview.content);
    setIsEditMode(true);
  };

  const handleCancelClick = () => {
    setRating(existingReview.rating);
    setComment(existingReview.content);
    setIsEditMode(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lectureId) return;
    const commonBody = {
      content: comment,
      rating: rating,
    };
    if (existingReview) {
      return onUpdate(
        { reviewId: lectureId, data: commonBody }, // @TODO: reviewId는 lectureId로 변경 요청
        {
          onSuccess: () => {
            setComment("");
            setRating(0);
            setIsEditMode(false);
          },
        }
      );
    }
    return onSubmit(
      { lectureId: Number(lectureId), ...commonBody },
      {
        onSuccess: () => {
          setComment("");
          setRating(0);
        },
      }
    );
  };

  return (
    <form
      className="mb-[1rem] flex flex-col gap-[0.7rem]"
      onSubmit={handleSubmit}
    >
      <label className="typo-body-4 ml-[0.1rem]">수강평 남기기</label>
      <RateInput rating={rating} setRating={setRating} />
      <CommentInput comment={comment} setComment={setComment} />
      <div className="flex w-full justify-end gap-[0.5rem]">
        {existingReview && !isEditMode && (
          <button
            type="submit"
            className="typo-label-0 w-fit rounded-10 border-[1px] border-blue-200 bg-gradient-to-l from-blue-300 to-main-200 px-[1rem] py-[0.5rem] text-white shadow-main"
          >
            수정
          </button>
        )}
        {isEditMode && (
          <>
            <button
              type="button"
              className="typo-label-0 text-gray w-fit rounded-10 border-[1px] border-gray-200 bg-white px-[1rem] py-[0.5rem] shadow-bg hover:bg-gray-100 focus:outline-none"
              onClick={handleCancelClick}
            >
              취소
            </button>
            <button
              type="submit"
              className="typo-label-0 w-fit rounded-10 border-[1px] border-blue-200 bg-gradient-to-l from-blue-300 to-main-200 px-[1rem] py-[0.5rem] text-white shadow-main"
              onClick={handleEditClick}
            >
              {existingReview ? "수정" : "등록"}
            </button>
          </>
        )}
        {!existingReview && !isEditMode && (
          <button
            type="submit"
            className="typo-label-0 w-fit rounded-10 border-[1px] border-blue-200 bg-gradient-to-l from-blue-300 to-main-200 px-[1rem] py-[0.5rem] text-white shadow-main"
          >
            등록
          </button>
        )}
      </div>
    </form>
  );
};

export default ReviewForm;

const CommentInput = ({
  comment,
  setComment,
}: {
  comment: string;
  setComment: (value: string) => void;
}) => {
  return (
    <textarea
      className="typo-gray-700 h-[150px] w-full resize-none rounded-10 border border-gray-200 bg-white p-[1rem] shadow-bg focus:outline-none"
      value={comment}
      onChange={(e) => setComment(e.target.value)}
    />
  );
};

const RateInput = ({
  rating,
  setRating,
}: {
  rating: number;
  setRating: (value: number) => void;
}) => {
  const current = rating;

  return (
    <fieldset role="radiogroup">
      <div
        data-current={current}
        aria-live="polite"
        className="flex items-center gap-[0.2rem]"
      >
        {Array.from({ length: 5 }, (_, i) => {
          const starValue = i + 1;
          const inputId = `star-${starValue}`;
          const active = starValue <= current;
          return (
            <span key={starValue} className="star">
              <input
                type="radio"
                id={inputId}
                value={starValue}
                checked={rating === starValue}
                onChange={(e) => setRating(Number(e.target.value))}
                className="sr-only"
              />
              <label
                htmlFor={inputId}
                aria-label={`${starValue}점`}
                data-active={active}
                className="cursor-pointer"
              >
                <StarIcon
                  className={clsx(
                    "h-[1.5rem] w-[1.5rem]",
                    active ? "text-amber-400" : "text-gray-300"
                  )}
                />
              </label>
            </span>
          );
        })}
      </div>
    </fieldset>
  );
};
