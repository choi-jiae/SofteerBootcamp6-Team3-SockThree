import CourseCardGrid from "@/shared/components/course/grid/CourseCardGrid";
import CourseDetailGridItem from "@/shared/components/course/grid/CourseDetailGridItem";
import type { CourseWithDetail } from "@/shared/types/courseCard";
import { useNavigate } from "react-router";

interface CourseTabContentProps {
  cardItems: CourseWithDetail[];
}

const CourseTabContent = ({ cardItems }: CourseTabContentProps) => {
  const navigate = useNavigate();

  const handleCardClick = (courseId: number) => {
    navigate(`/course/${courseId}`);
  };

  const renderCourseCards = (course: CourseWithDetail) => (
    <CourseDetailGridItem
      key={course.courseId}
      imageUrl={course.imageUrl}
      teacherName={course.teacherName}
      title={course.title}
      days={course.days}
      rating={course.rating}
      reviews={course.reviews}
      startDate={course.startDate}
      endDate={course.endDate!}
      price={course.price}
      isHeartButton={course.isHeartButton}
      isHearted={course.isHearted}
      onClick={() => handleCardClick(course.courseId)}
    />
  );

  return (
    <div className="flex flex-col gap-[2.4375rem]">
      <span className="typo-title-4 pt-[1.25rem] text-gray-600">
        총 {cardItems.length}건
      </span>

      <CourseCardGrid
        data={cardItems}
        renderCard={renderCourseCards}
        emptyMessage="강좌가 없습니다."
      />
    </div>
  );
};

export default CourseTabContent;
