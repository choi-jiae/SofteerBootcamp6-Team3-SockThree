import CourseInfoCard from "@/shared/components/course/CourseInfoCard";
import { useLecture, useLectureBanner } from "@/shared/api/lectures";
import { useParams } from "react-router";

const CourseDetailHeader = () => {
  const { courseId: lectureId } = useParams<{ courseId: string }>();
  if (!lectureId) {
    throw new Error("lectureId is required");
  }
  const { data: bannerInfo } = useLectureBanner(Number(lectureId));
  const { data: courseInfo } = useLecture(Number(lectureId));

  if (!bannerInfo) return <div>배너 정보를 불러올 수 없습니다.</div>;

  return (
    <>
      <CourseInfoCard courseInfo={bannerInfo} />
      <div className="min-h-[10rem] w-full rounded-[1.5rem] bg-white shadow-bg">
        <div className="flex flex-col gap-[0.5rem] p-[2rem]">
          <h3 className="typo-body-4">강좌 소개</h3>
          <span className="line-clamp-5 max-h-[5rem] min-h-[4rem]">
            {courseInfo?.instruction}
          </span>
        </div>
      </div>
    </>
  );
};

export default CourseDetailHeader;
