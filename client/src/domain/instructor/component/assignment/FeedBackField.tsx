import { useUpdateFeedback } from "@/domain/instructor/api/assignments";
import { useState } from "react";

interface FeedBackFieldProps {
  submittedFeedBack?: string;
  submissionId: number;
  assignmentId: number;
}
const FeedBackField = ({
  submissionId,
  assignmentId,
  submittedFeedBack,
}: FeedBackFieldProps) => {
  const [feedback, setFeedback] = useState("");
  const [newSubmittedFeedBack, setNewSubmittedFeedBack] = useState(
    submittedFeedBack || ""
  );
  const updateFeedback = useUpdateFeedback(submissionId, assignmentId);

  const handleFeedbackChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setFeedback(e.target.value);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (feedback.trim() === "") {
      return;
    }

    updateFeedback.mutate({ feedback: feedback });
    setFeedback(""); // 제출 후 입력 필드 초기화
    setNewSubmittedFeedBack(feedback); // 새로 제출한 피드백 상태 업데이트
  };

  if (newSubmittedFeedBack) {
    return (
      <p className="w-full resize-none rounded-[1.25rem] bg-gray-100 p-5 focus:outline-gray-400">
        {newSubmittedFeedBack}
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
