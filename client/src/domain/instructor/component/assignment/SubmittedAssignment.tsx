import { useSubmissionsByAssignment } from "@/domain/instructor/api/assignments";
import Pagenation from "@/domain/instructor/component/assignment/Pagnation";
import SubmissionItem from "@/domain/instructor/component/assignment/SubmissionItem";
import {
  useAssignmentsByLectureId,
  type AssignmentResponse,
} from "@/shared/api/assignments";
import { useNumberParams } from "@/shared/hook/useNumberParams";
import { useEffect, useRef, useState } from "react";

export interface SubmittedAssignment {
  id: number;
  studentId: number;
  studentName: string;
  assignmentId: number;
  assignmentName: string;
  lectureId: number;
  lectureName: string;
  fileUrl: string;
  content: string;
  submittedAt: string;
}

const SubmittedAssignment = () => {
  const { courseId: lectureId } = useNumberParams(["courseId"]);
  const { data: assignmentsByLectureId } = useAssignmentsByLectureId(
    lectureId!
  );
  const [expandedAssignment, setExpandedAssignment] = useState<number | null>(
    null
  );
  const itemRef = useRef<HTMLDivElement>(null);

  const handleDownload = (fileUrl: string) => {
    // s3 파일 다운로드 로직
    window.open(fileUrl, "_blank");
  };

  const toggleAssignment = (assignmentId: number) => {
    setExpandedAssignment(
      expandedAssignment === assignmentId ? null : assignmentId
    );
  };

  useEffect(() => {
    if (expandedAssignment && itemRef.current) {
      setTimeout(() => {
        itemRef.current?.scrollIntoView({
          behavior: "smooth", // 부드러운 스크롤
          block: "nearest", // 전체 항목이 보이도록
          inline: "nearest",
        });
      }, 100);
    }
  }, [expandedAssignment]);

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <h1 className="typo-heading-1 text-gray-900">제출된 과제</h1>
      </div>

      {/* 과제 목록 */}
      <div ref={itemRef} className="space-y-6">
        {assignmentsByLectureId?.map((assignment: AssignmentResponse) => (
          <div
            key={assignment.id}
            className="rounded-lg bg-white shadow-sm transition-all hover:shadow-md"
          >
            {/* 과제 헤더 - 클릭 가능 */}
            <div
              className="cursor-pointer p-6"
              onClick={() => toggleAssignment(assignment.id)}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="mb-2 flex flex-row items-center gap-3">
                    <h2 className="typo-title-3 text-gray-900">
                      {assignment.title}
                    </h2>
                    <p className="typo-label-1 text-gray-600">
                      마감일:{" "}
                      {new Date(assignment.dueDate).toLocaleDateString()}
                    </p>
                  </div>
                  <p className="typo-body-2 mb-3 text-gray-600">
                    {assignment.content}
                  </p>
                  <button
                    className="typo-body-2 text-main-600 hover:text-main-700"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDownload(assignment.fileDownloadLink);
                    }}
                  >
                    파일 보기
                  </button>
                </div>

                {/* 확장/축소 아이콘 */}
                <div className="ml-4">
                  <svg
                    className={`h-6 w-6 text-gray-400 transition-transform ${
                      expandedAssignment === assignment.id ? "rotate-180" : ""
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
            </div>

            {/* 제출 목록 - 확장 시에만 표시 */}
            {expandedAssignment === assignment.id && (
              <div className="border-t border-gray-200">
                <div className="p-6 pt-4">
                  <h3 className="typo-body-1 mb-4 font-medium text-gray-700">
                    제출된 과제 목록
                  </h3>
                  <SubmissionList assignmentId={assignment.id} />
                </div>
              </div>
            )}
          </div>
        ))}

        {(!assignmentsByLectureId || assignmentsByLectureId.length === 0) && (
          <div className="rounded-lg bg-gray-50 p-8 text-center">
            <p className="typo-body-2 text-gray-500">
              아직 과제가 생성되지 않았습니다.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

interface SubmissionListProps {
  assignmentId: number;
}

const SubmissionList = ({ assignmentId }: SubmissionListProps) => {
  const [currentPage, setCurrentPage] = useState(0);
  const pageSize = 5;

  const { data: submissionsByAssignment } = useSubmissionsByAssignment(
    assignmentId,
    { page: currentPage, size: pageSize }
  );
  const [selectedAssignment, setSelectedAssignment] = useState<number | null>(
    null
  );

  const handleDownload = (fileUrl: string, studentName: string) => {
    // TODO: 실제 파일 다운로드 구현
    console.log(`Downloading file for ${studentName}:`, fileUrl);
    window.open(fileUrl, "_blank");
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    setSelectedAssignment(null); // 페이지 변경 시 선택된 항목 초기화
  };

  if (!submissionsByAssignment?.content?.length) {
    return (
      <div className="rounded-lg bg-gray-50 p-4 text-center">
        <p className="typo-body-3 text-gray-500">
          아직 제출된 과제가 없습니다.
        </p>
      </div>
    );
  }

  const totalPages = submissionsByAssignment.totalPages || 0;
  const totalElements = submissionsByAssignment.totalElements || 0;

  return (
    <div className="space-y-4">
      {/* 제출 목록 */}
      <div className="space-y-3">
        {submissionsByAssignment.content.map((assignment) => (
          <SubmissionItem
            key={assignment.id}
            assignment={assignment}
            isExpanded={selectedAssignment === assignment.id}
            onToggle={() =>
              setSelectedAssignment(
                selectedAssignment === assignment.id ? null : assignment.id
              )
            }
            onDownload={handleDownload}
          />
        ))}
      </div>

      {/* 페이지네이션 */}
      {totalPages >= 1 && (
        <Pagenation
          pageSize={pageSize}
          currentPage={currentPage}
          handlePageChange={handlePageChange}
          totalPages={totalPages}
          totalElements={totalElements}
        />
      )}
    </div>
  );
};

export default SubmittedAssignment;
