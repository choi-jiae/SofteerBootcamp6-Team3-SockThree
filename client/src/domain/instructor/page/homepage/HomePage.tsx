import CourseTabContent from "@/shared/components/course/CourseTabContent";
import Button from "@/shared/components/Button";
import FilterTabBar from "@/shared/components/FilterTabBar";

import { useNavigate } from "react-router";
import {
  useTeacherLectures,
  type LectureSimpleCardResponse,
} from "@/domain/instructor/api/lectures";
import { isAfterDay } from "@/shared/utils/dateUtils";
import { getOrderedDays } from "@/shared/utils/mapperEnum";
import { useLogout } from "@/shared/api/auth";
import { useTeacherMyInfo } from "@/domain/instructor/api/teachers";

const HomePage = () => {
  const navigate = useNavigate();
  const { data: teacherLecturesData } = useTeacherLectures();
  const { data: teacherInfo } = useTeacherMyInfo();
  const logout = useLogout();

  const toCardVM = (lectureData: LectureSimpleCardResponse[]) => {
    return lectureData.map((lecture) => ({
      courseId: lecture.LectureId,
      imageUrl: lecture.presignedImageURL,
      teacherName: lecture.teacherName,
      title: lecture.lectureName,
      startDate: lecture.startDate,
      endDate: lecture.endDate,
      isTeacher: true,
      days: getOrderedDays(lecture.uploadDateList),
      rating: lecture.averageRating,
      reviews: lecture.reviewCount,
      price: lecture.fee,
      isHeartButton: false,
    }));
  };

  const cardItems = toCardVM(teacherLecturesData || []);

  const currentCourse =
    cardItems?.filter((lecture) => isAfterDay(lecture.endDate, new Date())) ||
    [];

  const endedCourse =
    cardItems?.filter((lecture) => !isAfterDay(lecture.endDate, new Date())) ||
    [];

  const tabItems = [
    {
      label: "진행 중인 강좌",
      content: <CourseTabContent cardItems={currentCourse} />,
    },
    {
      label: "종료된 강좌",
      content: <CourseTabContent cardItems={endedCourse} />,
    },
  ];

  const handleNewCourseClick = () => {
    navigate("/course/create");
  };

  const handleLogout = () => {
    logout.mutate();
  };

  return (
    <div className="flex w-full flex-col gap-[1.25rem] pt-[4.9375rem]">
      <div className="flex w-full items-center gap-10">
        <h1 className="typo-title-0">{teacherInfo?.name} 강사님, 안녕하세요</h1>
        <Button
          variant="ghost"
          size="xs"
          className="typo-label-1"
          onClick={handleLogout}
        >
          로그아웃
        </Button>
      </div>
      <div className="relative">
        <div className="absolute top-0 right-20 z-300">
          <Button variant="outline" onClick={handleNewCourseClick}>
            신규 강좌 등록하기
          </Button>
        </div>
        <FilterTabBar tabItems={tabItems} />
      </div>
    </div>
  );
};

export default HomePage;
