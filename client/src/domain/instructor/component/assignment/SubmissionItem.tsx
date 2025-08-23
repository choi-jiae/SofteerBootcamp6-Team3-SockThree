import FeedBackField from "@/domain/instructor/component/assignment/FeedBackField";
import type { SubmittedAssignment } from "@/domain/instructor/component/assignment/SubmittedAssignment";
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
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString("ko-KR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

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
    <div ref={itemRef} className="rounded-md border border-gray-200 transition-all hover:border-gray-300">
      {/* 기본 정보 */}
      <div
        className="flex cursor-pointer items-center justify-between p-4"
        onClick={onToggle}
      >
        <div className="flex items-center gap-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-main-100">
            <span className="typo-label-1 text-main-700">
              {assignment.studentName.charAt(0)}
            </span>
          </div>
          <div>
            <h3 className="typo-body-1 font-medium text-gray-900">
              {assignment.studentName}
            </h3>
            <p className="typo-label-2 text-gray-500">
              {assignment.submittedAt}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDownload(assignment.fileUrl, assignment.studentName);
            }}
            className="typo-label-2 rounded-md bg-gray-100 px-3 py-1 text-gray-700 transition-colors hover:bg-gray-200"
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
        <div className="border-t border-gray-200 p-4">
          <div className="space-y-3">
            <div>
              <h4 className="typo-body-2 mb-1 font-medium text-gray-700">
                제출 내용
              </h4>
              <p className="typo-body-3 leading-relaxed text-gray-600">
                {assignment.content}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="typo-label-2 font-medium text-gray-700">
                  제출 시간:
                </span>
                <span className="typo-label-2 ml-2 text-gray-600">
                  {formatDate(assignment.submittedAt)}
                </span>
              </div>
            </div>

            <FeedBackField assignmentId={assignment.id} />
          </div>
        </div>
      )}
    </div>
  );
};

export default SubmissionItem;
