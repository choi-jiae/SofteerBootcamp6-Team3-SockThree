
import StudentAssignmentItem from "@/domain/student/page/assignment/StudentAssignmentItem";
import {

  useAssignmentsByLectureId,
} from "@/shared/api/assignments";
import { useNumberParams } from "@/shared/hook/useNumberParams";
import { useState } from "react";

export interface StudentAssignment {
  id: number;
  title: string;
  content: string;
  fileDownloadLink: string;
  dueDate: string;
  lectureId: number;
}

const StudentAssignment = () => {
  const [selectedAssignment, setSelectedAssignment] = useState<number | null>(
    null
  );
  const { courseId } = useNumberParams(["courseId"]);
  const { data: assignmentsByLectureId } = useAssignmentsByLectureId(courseId!);

  const handleDownload = (fileUrl: string) => {
    // TODO: 실제 파일 다운로드 구현
    window.open(fileUrl, "_blank");
  };

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <h1 className="typo-heading-1 text-gray-900">제출된 과제</h1>
      </div>

      {/* 과제 목록 */}
      <div className="space-y-6">
        {assignmentsByLectureId?.map((assignment) => (
          <StudentAssignmentItem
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

        {assignmentsByLectureId?.length === 0 && (
          <div className="rounded-lg bg-gray-50 p-8 text-center">
            <p className="typo-body-2 text-gray-500">아직 과제가 없습니다.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentAssignment;
