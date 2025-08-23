import { useSubmissionsByAssignment } from "@/domain/instructor/api/assignments";
import SubmissionItem from "@/domain/instructor/component/assignment/SubmissionItem";
import {
  useAssignmentsByLectureId,
  type AssignmentResponse,
} from "@/shared/api/assignments";
import { useNumberParams } from "@/shared/hook/useNumberParams";
import { useState } from "react";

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

// 더미 데이터
const submittedAssignmentData: SubmittedAssignment[] = [
  {
    id: 1,
    studentId: 1,
    studentName: "김학생",
    assignmentId: 1,
    assignmentName: "Java 기초 과제",
    lectureId: 1,
    lectureName: "Java 프로그래밍 기초",
    fileUrl: "https://s3.amazonaws.com/bucket/assignments/file.pdf",
    content: "과제 설명입니다.",
    submittedAt: "2023-12-01T10:00:00",
  },
  {
    id: 2,
    studentId: 2,
    studentName: "이학생",
    assignmentId: 1,
    assignmentName: "Java 기초 과제",
    lectureId: 1,
    lectureName: "Java 프로그래밍 기초",
    fileUrl: "https://s3.amazonaws.com/bucket/assignments/file2.pdf",
    content: "Java 기초 개념을 정리하고 예제 코드를 작성했습니다.",
    submittedAt: "2023-12-01T14:30:00",
  },
  {
    id: 3,
    studentId: 3,
    studentName: "박학생",
    assignmentId: 2,
    assignmentName: "데이터베이스 설계",
    lectureId: 1,
    lectureName: "Java 프로그래밍 기초",
    fileUrl: "https://s3.amazonaws.com/bucket/assignments/file3.pdf",
    content: "ERD 다이어그램과 함께 데이터베이스를 설계했습니다.",
    submittedAt: "2023-12-02T09:15:00",
  },
];

const SubmittedAssignment = () => {
  const { courseId: lectureId } = useNumberParams(["courseId"]);
  const { data: assignmentsByLectureId } = useAssignmentsByLectureId(
    lectureId!
  );

  const handleDownload = (fileUrl: string) => {
    // s3 파일 다운로드 로직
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
        {assignmentsByLectureId?.map((assignment: AssignmentResponse) => (
          <>
            <div
              key={assignment.id}
              className="rounded-lg bg-white p-6 shadow-sm"
            >
              <div className="mb-4 flex flex-col justify-between">
                <div className="flex flex-row gap-3">
                  <h2 className="typo-title-3 text-gray-900">
                    {assignment.title}
                  </h2>
                  <p className="typo-label-1 text-gray-600">
                    마감일: {new Date(assignment.dueDate).toLocaleDateString()}
                  </p>
                </div>
                <p className="typo-body-2 text-gray-600">
                  {assignment.content}
                </p>
                <button
                  className="typo-body-2 text-main-600 hover:text-main-700"
                  onClick={() => handleDownload(assignment.fileDownloadLink)}
                >
                  파일 보기
                </button>
              </div>
              <hr className="my-4 h-[.0625rem] w-full text-gray-400" />
              <SubmissionList assignmentId={assignment.id} />
            </div>
          </>
        ))}

        {submittedAssignmentData.length === 0 && (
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
  const { data: submissionsByAssignment } = useSubmissionsByAssignment(
    assignmentId,
    { size: 10 }
  );
  const [selectedAssignment, setSelectedAssignment] = useState<number | null>(
    null
  );

  const handleDownload = (fileUrl: string, studentName: string) => {
    // TODO: 실제 파일 다운로드 구현
    console.log(`Downloading file for ${studentName}:`, fileUrl);
    window.open(fileUrl, "_blank");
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

  return (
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
  );
};

export default SubmittedAssignment;
