import { useMySubmissionByAssignment } from "@/domain/student/api/assignments";
import SubmitAssignmentModal from "@/domain/student/component/assignment/SubmitAssignmentModal";
import useModal from "@/shared/hook/useModal";
import { formatDate } from "@/shared/utils/dateUtils";

interface MyAssignmentProps {
  assignmentTitle?: string;
  assignmentContent?: string;
  assignmentDueDate?: string;
  assignmentId: number;
  isOverdue?: boolean;
  isSubmitted: boolean;
}
const MyAssignment = ({
  assignmentTitle,
  assignmentContent,
  assignmentDueDate,
  assignmentId,
  isOverdue,
  isSubmitted,
}: MyAssignmentProps) => {
  const { modalRef, closeModal, openModal } = useModal();
  const { data: mySubmission } = useMySubmissionByAssignment(
    assignmentId,
    isSubmitted
  );

  const handleDownload = (fileUrl: string) => {
    window.open(fileUrl, "_blank");
  };

  if (isSubmitted && mySubmission) {
    return (
      <div className="space-y-6">
        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          {/* 헤더 */}
          <div className="mb-6 flex items-center gap-3">
            <div>
              <h1 className="typo-title-5 text-gray-900">내가 제출한 과제</h1>
            </div>
          </div>

          {/* 제출 내용 */}
          <div className="space-y-4">
            <div>
              <div className="mb-3 flex items-center">
                <button
                  className="typo-label-2 typo-label-2 hover:bg-gray-200-colors inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gray-100 px-3 py-2 text-gray-800 outline-1 outline-gray-300 transition-colors hover:bg-gray-200"
                  onClick={() => handleDownload(mySubmission.fileUrl)}
                >
                  제출한 파일 확인하기
                </button>
              </div>
              <div className="rounded-lg bg-gray-50 p-4">
                <p className="typo-label-2 leading-relaxed whitespace-pre-wrap text-gray-700">
                  {mySubmission.content}
                </p>
              </div>
            </div>

            {/* 제출 정보 */}
            <div className="p-4">
              <div className="flex items-center gap-2">
                <span className="typo-label-2 text-gray-700">제출 일자:</span>
                <span className="typo-label-2 text-gray-600">
                  {formatDate(mySubmission.submittedAt, ".", true)}
                </span>
              </div>
            </div>
          </div>
        </div>
        <hr className="border-t border-gray-200" />

        {mySubmission.feedback && (
          <div className="space-y-4">
            <h4 className="typo-title-5 mb-2 text-gray-700">강사 피드백</h4>

            <p className="w-full resize-none rounded-[1.25rem] bg-gray-100 p-5 focus:outline-gray-400">
              {mySubmission.feedback}
            </p>
          </div>
        )}
      </div>
    );
  }

  if (!isSubmitted && !isOverdue) {
    return (
      <>
        <div className="rounded-xl border-2 border-dashed border-gray-200 bg-white p-12 text-center">
          <div className="mb-6">
            <h3 className="typo-body-1 mb-2 text-gray-900">
              아직 과제를 제출하지 않았습니다
            </h3>
            <p className="typo-body-5 text-gray-500">
              과제를 제출하면 여기서 확인할 수 있습니다
            </p>
          </div>
          <button
            onClick={openModal}
            className="typo-body-3 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-main-600 px-6 py-3 text-white transition-colors hover:bg-main-700"
          >
            과제 제출하기
          </button>
        </div>
        <SubmitAssignmentModal
          modalRef={modalRef}
          closeModal={closeModal}
          assignmentId={assignmentId}
          assignmentTitle={assignmentTitle}
          assignmentContent={assignmentContent}
          assignmentDueDate={assignmentDueDate}
        />
      </>
    );
  }
};

export default MyAssignment;
