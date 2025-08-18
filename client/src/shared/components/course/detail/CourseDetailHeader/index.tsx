import Banner from "./Banner";
import { useLecture, useLectureBanner } from "@/shared/api/lectures";
import { useParams } from "react-router";
import Description from "@/shared/components/course/detail/CourseDetailHeader/Description.tsx";

const CourseDetailHeader = () => {
  const { courseId: lectureId } = useParams<{ courseId: string }>();
  if (!lectureId) {
    throw new Error("lectureId is required");
  }
  const { data: bannerInfo } = useLectureBanner(Number(lectureId));
  const { data: courseInfo } = useLecture(Number(lectureId));
  const { description = "" } = courseInfo || {};

  return (
    <>
      <Banner bannerInfo={bannerInfo} />
      <Description description={description} />
    </>
  );
};

export default CourseDetailHeader;
