import {
  useRecommendedLectures,
  type RecommendedLectureResponse,
} from "@/domain/student/api/lectures";
import { useMyInfo } from "@/domain/student/api/students";
import RecommendedCourseListCarousel from "@/domain/student/component/homepage/RecommendedCourseListCarousel";
import { getDayValue } from "@/shared/utils/mapperEnum";

const RecommendedCourseListView = () => {
  const { data: recommendedLectures } = useRecommendedLectures();
  const { data: myInfoData } = useMyInfo();

  return (
    <div className="flex flex-col items-start gap-[3.9375rem]">
      <div className="flex flex-row items-end justify-end gap-[1.0625rem]">
        <p className="typo-title-0">
          {myInfoData?.name}님을 위한 <br /> 추천 강좌 리스트예요
        </p>
        <span className="typo-body-1 text-gray-500">
          추천 강좌 TOP{recommendedLectures?.length}
        </span>
      </div>
      <div className="relative h-[10.4375rem] w-[62.5rem]">
        <RecommendedCourseListCarousel
          recommendedListItems={toRecommendVM(recommendedLectures) || []}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent to-bg" />
      </div>
    </div>
  );
};

const order = ["월", "화", "수", "목", "금", "토", "일"];

const toRecommendVM = (data?: RecommendedLectureResponse[]) => {
  return data?.map((item) => ({
    courseId: item.lectureId,
    teacherName: item.teacherName,
    courseTitle: item.name,
    courseDays: getDayValue(
      "summary",
      [...new Set(item.uploadDayOfWeekList)].sort(
        (a, b) => order.indexOf(a) - order.indexOf(b)
      )
    ),
    nowStudents: item.currentEnrollmentStudentCount,
    maxStudents: item.maxStudentCount,
  }));
};

export default RecommendedCourseListView;
