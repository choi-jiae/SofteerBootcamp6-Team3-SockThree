import { clsx } from "clsx";

const CommentInput = ({
  comment,
  setComment,
  disabled = false,
}: {
  comment: string;
  setComment: (value: string) => void;
  disabled?: boolean;
}) => {
  return (
    <div className="relative">
      <textarea
        className={clsx(
          "typo-gray-700 h-[150px] w-full resize-none rounded-10 border border-gray-200 bg-white p-[1rem] shadow-bg focus:outline-none",
          { "pointer-events-none opacity-50": disabled }
        )}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="수강평을 작성해주세요."
        disabled={disabled}
      />
    </div>
  );
};

export default CommentInput;
