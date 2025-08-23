import { useMySubmissionByAssignment } from "@/domain/student/api/assignments";
import SubmitAssignmentModal from "@/domain/student/page/assignment/SubmitAssignmentModal";
import useModal from "@/shared/hook/useModal";

interface MyAssignmentProps {
  assignmentTitle?: string;
  assignmentContent?: string;
  assignmentDueDate?: string;
  assignmentId: number;
}
const MyAssignment = ({
  assignmentTitle,
  assignmentContent,
  assignmentDueDate,
  assignmentId,
}: MyAssignmentProps) => {
  const { modalRef, closeModal, openModal } = useModal();
  const { data: mySubmission } = useMySubmissionByAssignment(assignmentId);
  const handleDownload = (fileUrl: string) => {
    window.open(fileUrl, "_blank");
  };

  if (!mySubmission) {
    return (
      <>
        <div className="rounded-lg bg-gray-50 p-8 text-center">
          <div className="rounded-lg bg-gray-50 p-8 text-center">
            <p className="typo-body-2 text-gray-500">
              아직 과제를 제출하지 않았습니다.
            </p>
          </div>
          <button className="mt-4 rounded-md bg-main-500 px-4 py-2">
            <span className="typo-body-2 text-white" onClick={openModal}>
              과제 제출하기
            </span>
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
  return (
    <div className="space-y-3">
      <h1 className="typo-heading-1 text-gray-900">내가 제출한 과제</h1>
      <div>
        <div className="flex flex-row items-center gap-3">
          <h4 className="typo-body-2 mb-1 font-medium text-gray-700">
            제출 내용
          </h4>
          <button
            className="typo-body-4 rounded-md bg-gray-100 px-3 py-1 text-gray-700 outline transition-colors hover:bg-gray-200"
            onClick={() => handleDownload(mySubmission.fileUrl)}
          >
            제출한 파일 확인하기
          </button>
        </div>
        <p className="typo-body-3 leading-relaxed text-gray-600">
          {mySubmission.content}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <span className="typo-label-2 font-medium text-gray-700">
            제출 시간:
          </span>
          <span className="typo-label-2 ml-2 text-gray-600">
            {mySubmission.submittedAt}
          </span>
        </div>
      </div>
    </div>
  );
};

export default MyAssignment;
