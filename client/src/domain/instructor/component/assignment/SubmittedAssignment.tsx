import { useSubmissionsByAssignment } from "@/domain/instructor/api/assignments";
import Pagenation from "@/domain/instructor/component/assignment/Pagnation";
import SubmissionItem from "@/domain/instructor/component/assignment/SubmissionItem";
import {
  useAssignmentsByLectureId,
  type AssignmentResponse,
} from "@/shared/api/assignments";
import { useNumberParams } from "@/shared/hook/useNumberParams";
import { useEffect, useRef, useState } from "react";
import TriangleUpIcon from "@/assets/icons/default/triangle-up.svg?react";
import TriangleDown from "@/assets/icons/default/triangle-down.svg?react";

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
  const { data: assignmentsByLectureId, isLoading } = useAssignmentsByLectureId(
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
      <div className="mb-8 flex items-center justify-start">
        {assignmentsByLectureId && assignmentsByLectureId.length > 0 && (
          <div className="rounded-lg bg-main-50 px-4 py-2">
            <span className="typo-label-1 text-main-700">
              총 {assignmentsByLectureId.length}개의 과제
            </span>
          </div>
        )}
      </div>

      {/* 과제 목록 */}
      <div ref={itemRef} className="space-y-4">
        {assignmentsByLectureId?.map((assignment: AssignmentResponse) => (
          <div
            key={assignment.id}
            className="rounded-xl border border-gray-100 bg-white shadow-sm transition-all hover:border-gray-200 hover:shadow-md"
          >
            {/* 과제 헤더 - 클릭 가능 */}
            <div
              className="cursor-pointer p-6 flex flex-col gap-5"
              onClick={() => toggleAssignment(assignment.id)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 flex flex-col gap-3">
                  {/* 과제 제목과 마감일 */}
                  <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <h2 className="typo-title-5 text-gray-900">
                      {assignment.title}
                    </h2>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-gray-200 px-3 py-1">
                        <span className="typo-caption text-gray-900">
                          마감일:{" "}
                          {new Date(assignment.dueDate).toLocaleDateString()}
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* 과제 파일 다운로드 */}
                  <div className="flex items-center gap-2">
                    <button
                      className="typo-label-2 items-center cursor-pointer gap-2 rounded-lg bg-main-100 p-2 text-main-700 transition-colors hover:bg-main-200"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDownload(assignment.fileDownloadLink);
                      }}
                    >
                      과제 파일 보기
                    </button>
                  </div>

                  {/* 과제 설명 */}
                  <p className="typo-label-2 leading-relaxed text-gray-600">
                    {assignment.content}
                  </p>
                </div>

                {/* 확장/축소 아이콘 */}
                <div className="ml-6 flex items-center">
                  <div
                    className={`rounded-full p-2 transition-colors ${
                      expandedAssignment === assignment.id
                        ? "bg-main-100"
                        : "bg-gray-100"
                    }`}
                  >
                    {expandedAssignment === assignment.id ? (
                      <TriangleUpIcon className="h-5 w-5 text-main-600" />
                    ) : (
                      <TriangleDown className="h-5 w-5 text-gray-400" />
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* 제출 목록 - 확장 시에만 표시 */}
            {expandedAssignment === assignment.id && (
              <div className="border-gray-100 bg-gray-50 rounded-xl">
                <div className="p-6">
                  <div className="mb-4 flex items-center gap-2">
                    <h3 className="typo-body-1 font-semibold text-gray-700">
                      제출된 과제 목록
                    </h3>
                  </div>
                  <SubmissionList assignmentId={assignment.id} />
                </div>
              </div>
            )}
          </div>
        ))}

        {(!isLoading && assignmentsByLectureId?.length === 0) && (
          <div className="rounded-xl border-2 border-dashed border-gray-200 bg-white p-12 text-center">
            <h3 className="typo-body-1 mb-2 font-medium text-gray-900">
              아직 과제가 없습니다
            </h3>
            <p className="typo-body-3 mb-6 text-gray-500">
              강의에 과제를 추가하면 학생들의 제출 현황을 확인할 수 있습니다.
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

  const handleDownload = (fileUrl: string) => {
    window.open(fileUrl, "_blank");
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    setSelectedAssignment(null);
  };

  if (!submissionsByAssignment?.content?.length) {
    return (
      <div className="rounded-lg bg-gray-50 p-4 text-center">
        <p className="typo-body-5 text-gray-500">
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
