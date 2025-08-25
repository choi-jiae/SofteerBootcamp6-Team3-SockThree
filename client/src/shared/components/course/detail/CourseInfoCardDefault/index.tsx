import { useNavigate, useParams } from "react-router";
import { useLecture, useLectureInfoSideBar } from "@/shared/api/lectures";
import { useCreateEnrollment } from "@/domain/student/api/enrollments";
import ApplyButton from "@/shared/components/course/detail/CourseInfoCardDefault/ApplyButton";
import CohortBadge from "@/shared/components/course/detail/CourseInfoCardDefault/CohortBadge";
import CourseUploadTimesList from "@/shared/components/course/detail/CourseInfoCardDefault/CourseUploadTimesList";
import CourseDuration from "@/shared/components/course/detail/CourseInfoCardDefault/CourseDuration";
import Level from "@/shared/components/course/detail/CourseInfoCardDefault/Level";
import Fee from "@/shared/components/course/detail/CourseInfoCardDefault/Fee";
import { getOrderedUploadTimes } from "@/shared/utils/sortUtils.ts";

interface CourseInfoCardProps {
  isEnrolled?: boolean;
}

const CourseInfoCardDefault = ({ isEnrolled }: CourseInfoCardProps) => {
  const { courseId: lectureId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();

  const { data: sideBarInfo } = useLectureInfoSideBar(Number(lectureId));
  const { data: lectureInfo } = useLecture(Number(lectureId));
  const createEnrollment = useCreateEnrollment({
    lectureId: Number(lectureId),
  });

  const handleApply = () => {
    createEnrollment.mutate(undefined, {
      onSuccess: () => {
        navigate(`/course/${lectureId}/dashboard`);
      },
      onError: (error) => {
        throw new Error("강좌 신청에 실패했습니다: " + error.message);
      },
    });
  };

  return (
    <article className="flex min-h-[500px] w-[20.5rem] flex-col gap-[1rem] rounded-[1.25rem] bg-white p-6 shadow-sm">
      {lectureInfo && (
        <>
          <CohortBadge cohort={lectureInfo?.cohort} />
          <h3 className="h-[1rem] text-xl font-extrabold text-gray-900">
            {lectureInfo?.name}
          </h3>
          <CourseUploadTimesList
            uploadTimesList={
              getOrderedUploadTimes(sideBarInfo?.uploadTimesList) || []
            }
          />
          <div className="h-px w-full bg-gray-200" />
          <CourseDuration
            startDate={lectureInfo?.startDate || " "}
            endDate={lectureInfo?.endDate || " "}
          />
          <div className="h-px w-full bg-gray-200" />
          <Level level={sideBarInfo?.level}></Level>
          <div className="h-px w-full bg-gray-200" />
          <Fee fee={sideBarInfo?.fee} />
          <ApplyButton
            isEnrolled={isEnrolled}
            startDate={lectureInfo?.startDate}
            endDate={lectureInfo?.endDate}
            onClick={handleApply}
          />
        </>
      )}
    </article>
  );
};

export default CourseInfoCardDefault;
