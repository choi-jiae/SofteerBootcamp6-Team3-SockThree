import type { StudentAssignment } from "@/domain/student/component/assignment/StudentAssignment";
import MyAssignment from "@/domain/student/component/assignment/MyAssignment";
import { differenceInCalendarDays } from "date-fns";

import {
  useCheckSubmissionStatus,
  useMySubmissionByAssignment,
} from "@/domain/student/api/assignments";
import { useEffect, useRef } from "react";
import GradationChip from "@/shared/components/GradationChip";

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
  const { data: checkSubmissionStatus } = useCheckSubmissionStatus(
    assignment.id
  );
  const { data: mySubmission } = useMySubmissionByAssignment(
    assignment.id,
    checkSubmissionStatus?.isSubmitted || false
  );

  const itemRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isExpanded && itemRef.current) {
      setTimeout(() => {
        itemRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
          inline: "nearest",
        });
      }, 100);
    }
  }, [isExpanded]);

  const calculateDaysUntilDue = (dueDate: string) => {
    return differenceInCalendarDays(new Date(dueDate), new Date());
  };

  // 상태 정보 계산
  const daysUntilDue = calculateDaysUntilDue(assignment.dueDate);
  const isOverdue = daysUntilDue < 0;
  const isDueToday = daysUntilDue === 0;
  const isDueSoon = daysUntilDue > 0 && daysUntilDue <= 3;

  const isSubmitted = checkSubmissionStatus?.isSubmitted || false;

  // 상태별 스타일과 텍스트
  const getStatusBadge = () => {
    const conditions: { when: boolean; text: string; className: string }[] = [
      {
        when: isSubmitted,
        text: "제출 완료",
        className: "bg-main-200 text-gray-800",
      },
      {
        when: isOverdue,
        text: "마감됨",
        className: "bg-gray-100 text-gray-600",
      },
      {
        when: isDueToday,
        text: "오늘 마감",
        className: "bg-orange-100 text-orange-700",
      },
      {
        when: isDueSoon,
        text: `${daysUntilDue}일 남음`,
        className: "bg-yellow-100 text-yellow-700",
      },
    ];

    return (
      conditions.find((c) => c.when) ?? {
        text: `${daysUntilDue}일 남음`,
        className: "bg-blue-100 text-blue-700",
      }
    );
  };

  const statusBadge = getStatusBadge();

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
            <h3 className="typo-title-5 mb-1 text-gray-900">
              {assignment.title}
            </h3>
            <p className="typo-label-2 text-gray-500">
              마감일: {assignment.dueDate}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {mySubmission?.feedback && (
            <GradationChip>
              <span className="typo-label-4">피드백 완료</span>
            </GradationChip>
          )}
          {/* 상태 배지 */}
          <span
            className={`typo-label-4 rounded-10 px-[0.4rem] py-[0.4rem] ${statusBadge.className}`}
          >
            {statusBadge.text}
          </span>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onDownload(assignment.fileDownloadLink);
            }}
            className="typo-label-2 cursor-pointer rounded-xl bg-gray-100 px-3 py-2 text-gray-800 outline-1 outline-gray-300 transition-colors hover:bg-gray-200"
          >
            파일 다운로드
          </button>

          <div
            className={`h-5 w-5 text-gray-400 transition-transform ${
              isExpanded ? "rotate-180" : ""
            }`}
          >
            ▼
          </div>
        </div>
      </div>

      {/* 상세 정보 */}
      {isExpanded && (
        <div
          ref={itemRef}
          className="rounded-xl border-t border-gray-100 bg-gray-50"
        >
          <div className="space-y-4 p-5">
            {/* 과제 상세 내용 */}
            <div className="rounded-lg bg-white p-5">
              <h4 className="typo-title-5 mb-2 flex items-center gap-2 text-gray-700">
                과제 내용
              </h4>
              <p className="typo-label-2 leading-relaxed whitespace-pre-wrap text-gray-600">
                {assignment.content}
              </p>
            </div>

            {/* 내 과제 제출 현황 */}
            <div className="rounded-lg bg-white p-5">
              <MyAssignment
                assignmentId={assignment.id}
                assignmentTitle={assignment.title}
                assignmentContent={assignment.content}
                assignmentDueDate={assignment.dueDate}
                isOverdue={isOverdue}
                isSubmitted={isSubmitted}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentAssignmentItem;
