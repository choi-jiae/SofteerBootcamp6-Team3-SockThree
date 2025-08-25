import InstructorInfoWidget from "@/shared/components/widgets/InstructorInfoWidget.tsx";
import { useNumberParams } from "@/shared/hook/useNumberParams.ts";
import { useLecture } from "@/shared/api/lectures.ts";
import { useWaitOccupy } from "@/domain/student/api/wait";

const CourseDetailOverviewPage = () => {
  const { courseId: lectureId } = useNumberParams(["courseId"]);
  if (!lectureId) throw new Error("lectureId is required");
  const { data: courseInfo } = useLecture(lectureId);

  useWaitOccupy(lectureId, 30000);

  return (
    <div className="flex flex-col gap-[2rem]">
      <InstructorInfoWidget size="large" />
      <div className="flex min-h-[200px] w-full flex-col gap-[0.5rem] rounded-2xl bg-white p-[1.5rem]">
        <div className="typo-body-4">강좌 상세 소개</div>
        <div className="leading-5 whitespace-pre-wrap">
          {courseInfo?.description}
        </div>
      </div>
    </div>
  );
};

export default CourseDetailOverviewPage;
