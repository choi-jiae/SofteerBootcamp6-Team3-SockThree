import { useCheckEnrollment } from "@/domain/student/api/enrollments";
import { useParams } from "react-router";
import ReviewForm from "@/shared/components/review/ReviewForm.tsx";
import ReviewList from "@/shared/components/review/ReviewList.tsx";
import { useAuth } from "@/shared/hook/useAuth.tsx";

const CourseDetailReviewPage = () => {
  const { courseId: lectureId } = useParams<{ courseId: string }>();
  const { data: enrollment } = useCheckEnrollment(Number(lectureId));
  const { isEnrolled } = enrollment || { isEnrolled: false };
  const { userType } = useAuth();

  return (
    <div className="flex flex-col">
      {isEnrolled && userType === "student" && <ReviewForm />}
      <ReviewList />
    </div>
  );
};

export default CourseDetailReviewPage;
