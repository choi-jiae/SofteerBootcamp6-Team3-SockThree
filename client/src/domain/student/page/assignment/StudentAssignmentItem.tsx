import type { StudentAssignment } from "@/domain/student/page/assignment/StudentAssignment";
import MyAssignment from "@/domain/student/page/assignment/MyAssignment";

interface StudentAssignmentItemProps {
  assignment: StudentAssignment;
  isExpanded: boolean;
  onToggle: () => void;
  onDownload: (fileUrl: string) => void;
}

const StudentAssignmentItem = ({
  assignment,
  isExpanded,
  onToggle,
  onDownload,
}: StudentAssignmentItemProps) => {
  return (
    <div className="rounded-md border border-gray-200 transition-all hover:border-gray-300">
      {/* 기본 정보 */}
      <div
        className="flex cursor-pointer items-center justify-between p-4"
        onClick={onToggle}
      >
        <div className="flex items-center gap-4">
          <div>
            <h3 className="typo-body-1 font-medium text-gray-900">
              {assignment.title}
            </h3>
            <p className="typo-label-2 text-gray-500">
              마감일: {assignment.dueDate}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDownload(assignment.fileDownloadLink);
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
            <hr className="my-4 h-[.0625rem] w-full text-gray-400" />
            <MyAssignment
              assignmentId={assignment.id}
              assignmentTitle={assignment.title}
              assignmentContent={assignment.content}
              assignmentDueDate={assignment.dueDate}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentAssignmentItem;
