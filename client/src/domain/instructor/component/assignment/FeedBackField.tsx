import { useUpdateFeedback } from "@/domain/instructor/api/assignments";
import { useState } from "react";

interface FeedBackFieldProps {
  submittedFeedBack?: string;
  assignmentId?: number;
}
const FeedBackField = ({
  assignmentId,
  submittedFeedBack,
}: FeedBackFieldProps) => {
  const [feedback, setFeedback] = useState("");
  const updateFeedback = useUpdateFeedback(assignmentId!);

  const handleFeedbackChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setFeedback(e.target.value);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (feedback.trim() === "") {
      return;
    }
    console.log("Submitting feedback:", feedback);
    updateFeedback.mutate({ feedback: feedback });
    setFeedback(""); // 제출 후 입력 필드 초기화
  };

  if (submittedFeedBack) {
    return (
      <p className="h-[12.5rem] w-full resize-none rounded-[1.25rem] bg-gray-100 p-5 focus:outline-gray-400">
        {submittedFeedBack}
      </p>
    );
  }
  return (
    <form className="flex w-full flex-col items-end gap-2">
      <textarea
        placeholder="피드백을 입력하세요"
        className="h-[12.5rem] w-full resize-none rounded-[1.25rem] bg-gray-100 p-5 focus:outline-gray-400"
        value={feedback}
        onChange={handleFeedbackChange}
      />
      <button
        type="submit"
        disabled={feedback === ""}
        className="rounded-[.625rem] bg-main-500 px-5 py-3 text-white hover:bg-main-600 disabled:opacity-50"
        onClick={handleSubmit}
      >
        제출
      </button>
    </form>
  );
};
export default FeedBackField;
