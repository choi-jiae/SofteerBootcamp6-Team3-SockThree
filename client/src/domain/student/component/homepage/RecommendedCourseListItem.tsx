import {
  useLecture,
  useLectureBanner,
  useTeacherWidget,
} from "@/shared/api/lectures";
import { isAfterDay } from "@/shared/utils/dateUtils";
import { useNavigate } from "react-router";

interface RecommendedCourseListItemProps {
  listItemData: {
    courseId: number;
    teacherName: string;
    courseTitle: string;
    courseDays: string[];
    nowStudents: number;
    maxStudents: number;
  };
}
const RecommendedCourseListItem = ({
  listItemData,
}: RecommendedCourseListItemProps) => {
  const { data: lectureData } = useLecture(listItemData.courseId);
  const { data: lectureBannerData } = useLectureBanner(listItemData.courseId);
  const { data: teacherData } = useTeacherWidget(listItemData.courseId);
  const navigate = useNavigate();

  const getLectureStatus = (startDate: string, endDate: string) => {
    if (isAfterDay(new Date(), endDate)) return "종료";
    if (isAfterDay(new Date(), startDate)) return "모집 마감";
    return "모집 중";
  };

  const handleClick = () => {
    navigate(`/course/${listItemData.courseId}`);
  };
  return (
    <li
      className="flex h-[3.5rem] w-[62.5rem] cursor-pointer items-center justify-between"
      onClick={handleClick}
    >
      {/* 프로필 + 제목 */}
      <div className="flex items-center gap-2">
        {/* 상태 점 */}
        <span className="h-[.75rem] w-[.75rem] rounded-full bg-black" />
        {/* 프로필 이미지 */}
        <img
          src={teacherData?.profileImageUrl}
          alt="Teacher"
          className="h-[1.8125rem] w-[1.8125rem] rounded-full object-cover"
        />
        {/* 이름 + 제목 */}
        <div className="flex flex-row items-center gap-[1rem]">
          <span className="typo-title-6 text-black">
            {listItemData.teacherName}
          </span>
          <span className="typo-title-5 w-[18.75rem] overflow-hidden text-ellipsis whitespace-nowrap text-black">
            {listItemData.courseTitle}
          </span>
        </div>
      </div>

      {/* 타입 + 요일 + 인원 + 모집 상태*/}
      <div className="typo-body-5 flex w-[29.1875rem] flex-row items-center text-gray-600">
        <span className="flex flex-1/4">
          {lectureBannerData?.mainCategoryName}
        </span>
        <span className="flex flex-1/4">
          {listItemData.courseDays.join(" / ")}
        </span>
        <span className="flex flex-1/4">
          {listItemData.nowStudents}/{listItemData.maxStudents}명
        </span>
        <span className="typo-body-4 flex flex-1/4 text-black">
          {getLectureStatus(
            lectureData?.startDate || "",
            lectureData?.endDate || ""
          )}
        </span>
      </div>
    </li>
  );
};

export default RecommendedCourseListItem;
