import {
  useCreateReview,
  useDeleteReview,
  useMyReviewByLecture,
  useUpdateReview,
} from "@/domain/student/api/reviews.ts";
import { useEffect, useState } from "react";
import { useNumberParams } from "@/shared/hook/useNumberParams.ts";
import RateInput from "@/shared/components/review/RateInput.tsx";
import CommentInput from "@/shared/components/review/CommentInput.tsx";

const ReviewForm = () => {
  const { courseId: lectureId } = useNumberParams(["courseId"]);

  const { mutate: onSubmit } = useCreateReview();
  const { mutate: onUpdate } = useUpdateReview(lectureId ?? 0);
  const { mutate: onDelete } = useDeleteReview(lectureId ?? 0);

  const { data: existingReview } = useMyReviewByLecture(lectureId ?? 0);
  const [comment, setComment] = useState("");
  const [rating, setRating] = useState(0);
  const [isWritingMode, setIsWritingMode] = useState(false);

  const isDisabled = !isWritingMode && !!existingReview;

  useEffect(() => {
    if (existingReview) {
      setComment(existingReview.content);
      setRating(existingReview.rating);
      setIsWritingMode(false);
    } else {
      setComment("");
      setRating(0);
      setIsWritingMode(true);
    }
  }, [existingReview]);

  const handleDeleteClick = () => {
    if (!existingReview) return;
    onDelete(undefined, {
      onSuccess: () => {
        setIsWritingMode(false);
      },
    });
  };

  const handleEditClick = () => {
    setIsWritingMode(true);
  };

  const handleCancelClick = () => {
    setRating(existingReview?.rating || 0);
    setComment(existingReview?.content || "");
    setIsWritingMode(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const commonBody = {
      content: comment,
      rating: rating,
    };
    if (existingReview) {
      return onUpdate(
        {
          lectureId: lectureId ?? 0,
          data: commonBody,
        },
        {
          onSuccess: () => {
            setIsWritingMode(false);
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
          setIsWritingMode(false);
        },
      }
    );
  };

  return (
    <form
      className="mb-[1rem] flex flex-col gap-[2rem]"
      onSubmit={handleSubmit}
    >
      <div className="flex items-center gap-[1rem]">
        <label className="typo-title-3 ml-[0.1rem]">수강평 작성하기</label>
        {existingReview && (
          <p className="typo-label-3 text-gray-500">
            이미 수강평을 작성했습니다. 수정하시려면 하단의 수정 버튼을
            눌러주세요.
          </p>
        )}
      </div>
      <RateInput rating={rating} setRating={setRating} disabled={isDisabled} />
      <CommentInput
        comment={comment}
        setComment={setComment}
        disabled={isDisabled}
      />
      <div className="flex w-full justify-end gap-[0.5rem]">
        {existingReview && !isWritingMode && (
          <>
            <button
              className="typo-label-0 w-fit cursor-pointer rounded-10 border-[1px] border-red-200 bg-white px-[1rem] py-[0.5rem] text-red-400 shadow-bg hover:bg-gray-100 focus:outline-none"
              onClick={handleDeleteClick}
            >
              삭제
            </button>
            <button
              type="button"
              className="typo-label-0 w-fit cursor-pointer rounded-10 border-[1px] border-blue-200 bg-gradient-to-l from-blue-400 to-main-300 px-[1rem] py-[0.5rem] text-white shadow-main"
              onClick={handleEditClick}
            >
              수정
            </button>
          </>
        )}
        {isWritingMode && (
          <>
            <button
              type="button"
              className="typo-label-0 w-fit cursor-pointer rounded-10 border-[1px] border-gray-200 bg-white px-[1rem] py-[0.5rem] text-gray-500 shadow-bg hover:bg-gray-100 focus:outline-none"
              onClick={handleCancelClick}
            >
              취소
            </button>
            <button
              type="submit"
              className="typo-label-0 hover: w-fit cursor-pointer rounded-10 border-[1px] border-blue-200 bg-gradient-to-l from-blue-400 to-main-300 px-[1rem] py-[0.5rem] text-white shadow-main"
            >
              등록
            </button>
          </>
        )}
        {!existingReview && !isWritingMode && (
          <button
            type="submit"
            className="typo-label-0 w-fit cursor-pointer rounded-10 border-[1px] border-blue-200 bg-gradient-to-l from-blue-300 to-main-200 px-[1rem] py-[0.5rem] text-white shadow-main"
          >
            등록
          </button>
        )}
      </div>
    </form>
  );
};

export default ReviewForm;
