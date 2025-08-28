import SubmittedAssignment from "@/domain/instructor/component/assignment/SubmittedAssignment";
import UploadAssignmentModal from "@/domain/instructor/component/assignment/UploadAssignmentModal";
import Button from "@/shared/components/Button";

import useModal from "@/shared/hook/useModal";
import { useNumberParams } from "@/shared/hook/useNumberParams";

const CourseDetailAssignmentPage = () => {
  const { modalRef, openModal, closeModal } = useModal();
  const { courseId: lectureId } = useNumberParams(["courseId"]);
  return (
    <div>
      <div className="mb-6 flex items-center justify-end">
        <Button variant="outline" size="sm" onClick={openModal}>
          과제 추가
        </Button>
      </div>
      {/* <AssignmentList assignments={assignmentData}/> */}
      <SubmittedAssignment />
      <UploadAssignmentModal
        modalRef={modalRef}
        closeModal={closeModal}
        startDate="2025-08-11"
        endDate="2025-09-11"
        lectureId={lectureId!}
      />
    </div>
  );
};

export default CourseDetailAssignmentPage;
