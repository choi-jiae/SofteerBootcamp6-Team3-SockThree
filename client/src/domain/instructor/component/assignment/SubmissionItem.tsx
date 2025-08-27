import FeedBackField from "@/domain/instructor/component/assignment/FeedBackField";
import type { SubmittedAssignment } from "@/domain/instructor/component/assignment/SubmittedAssignment";
import { formatDate } from "@/shared/utils/dateUtils";
import { useEffect, useRef } from "react";

interface SubmissionItemProps {
  assignment: SubmittedAssignment;
  isExpanded: boolean;
  onToggle: () => void;
  onDownload: (fileUrl: string, studentName: string) => void;
}

const SubmissionItem = ({
  assignment,
  isExpanded,
  onToggle,
  onDownload,
}: SubmissionItemProps) => {
  const itemRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isExpanded && itemRef.current) {
      setTimeout(() => {
        itemRef.current?.scrollIntoView({
          behavior: "smooth", // 부드러운 스크롤
          block: "nearest", // 전체 항목이 보이도록
          inline: "nearest",
        });
      }, 100);
    }
  }, [isExpanded]);

  return (
    <div
      ref={itemRef}
      className="rounded-lg border border-gray-200 bg-white transition-all hover:border-gray-300 hover:shadow-sm"
    >
      {/* 기본 정보 */}
      <div
        className="flex cursor-pointer items-center justify-between p-5"
        onClick={onToggle}
      >
        <div className="flex items-center gap-4">
          <div>
            <h3 className="typo-body-1 mb-1 font-medium text-gray-900">
              {assignment.studentName}
            </h3>
            <p className="typo-label-2 text-gray-500">
              제출일: {formatDate(assignment.submittedAt, ".", true)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDownload(assignment.fileUrl, assignment.studentName);
            }}
            className="typo-label-2 cursor-pointer rounded-xl bg-gray-100 px-3 py-2 text-gray-800 outline-1 outline-gray-300 transition-colors hover:bg-gray-200"
          >
            파일 다운로드
          </button>

          <svg
            className={`h-5 w-5 text-gray-400 transition-transform ${
              isExpanded ? "rotate-180" : ""
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </div>
      </div>

      {/* 상세 정보 */}
      {isExpanded && (
        <div className="border-t border-gray-100 bg-gray-50">
          <div className="space-y-4 p-5">
            {/* 제출 내용 */}
            <div className="rounded-lg bg-white p-5">
              <h4 className="typo-body-3 mb-2 flex items-center gap-2 font-medium text-gray-700">
                제출 내용
              </h4>
              <p className="typo-label-2 leading-relaxed whitespace-pre-wrap text-gray-600">
                {assignment.content}
              </p>
            </div>

            {/* 피드백 섹션 */}
            <div className="rounded-lg bg-white p-5">
              <h4 className="typo-body-3 mb-3 flex items-center gap-2 font-medium text-gray-700">
                피드백 작성
              </h4>
              <FeedBackField
                submissionId={assignment.id}
                assignmentId={assignment.assignmentId}
                submittedFeedBack={assignment.feedback}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubmissionItem;
