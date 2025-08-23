import SubmittedAssignment from "@/domain/instructor/component/assignment/SubmittedAssignment";
import UploadAssignmentModal from "@/domain/instructor/component/assignment/UploadAssignmentModal";

import useModal from "@/shared/hook/useModal";
import { useNumberParams } from "@/shared/hook/useNumberParams";

const CourseDetailAssignmentPage = () => {
  const { modalRef, openModal, closeModal } = useModal();
  const { courseId: lectureId } = useNumberParams(["courseId"]);
  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <button
          className="typo-body-2 rounded-md bg-main-600 px-4 py-2 text-white transition-colors hover:bg-main-700"
          onClick={openModal}
        >
          과제 추가
        </button>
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

// interface AssignmentListProps {
//   assignments: Assignment[];
// }

// const AssignmentList = ({assignments}: AssignmentListProps) => {
//   const { modalRef, openModal, closeModal } = useModal();
//   return (
//     <div className="grid grid-cols-3 gap-3">
//       {assignments.map((assignment) => (
//         <AssignmentItem
//           key={assignment.id}
//           assignment={assignment}
//           openModal={openModal}
//         />
//       ))}
//       <CheckAssignmentModal modalRef={modalRef} closeModal={closeModal} />
//     </div>
//   );
// };

// interface AssignmentItemProps {
//   assignment: Assignment;
//   openModal: () => void;
// }

// const AssignmentItem = ({ assignment, openModal }: AssignmentItemProps) => {
//   const { title, content, fileDownloadLink, dueDate } = assignment;
//   return (
//     <div className="flex w-[18.75rem] cursor-pointer flex-col gap-4 rounded-lg bg-white p-5 hover:shadow-main"
//       onClick={openModal}>
//       <h3 className="typo-body-1">{title}</h3>
//       <p className="typo-label-2 h-[6.25rem] text-gray-700">{content}</p>
//       {fileDownloadLink && (
//         <a
//           href={fileDownloadLink}
//           className="typo-label-2 text-main-600 hover:underline"
//         >
//           파일 다운로드
//         </a>
//       )}
//       <div className="typo-label-2 text-gray-500">
//         마감일: {new Date(dueDate).toLocaleDateString()}
//       </div>
//     </div>
//   );
// };

export default CourseDetailAssignmentPage;
