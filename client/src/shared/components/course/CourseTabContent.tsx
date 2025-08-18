import CourseCardGrid from "@/shared/components/course/CourseCardGrid";
import CourseDetailGridItem from "@/shared/components/course/CourseDetailGridItem";
import { useNavigate } from "react-router";

interface CourseDetailGridItemProps {
  courseId: number;
  imageUrl?: string;
  teacherName?: string;
  title?: string;
  days?: string[];
  startTime?: string;
  endTime?: string;
  rating?: number;
  reviews?: number;
  price?: number;
  isHeartButton?: boolean;
  defaultFavorite?: boolean;
}

interface CourseTabContentProps {
  cardItems: CourseDetailGridItemProps[];
}

const CourseTabContent = ({ cardItems }: CourseTabContentProps) => {
  const navigate = useNavigate();

  const handleCardClick = (courseId: number) => {
    navigate(`/instructor/course/${courseId}/dashboard`);
  };

  const renderCourseCards = (course: CourseDetailGridItemProps) => (
    <CourseDetailGridItem
      key={course.courseId}
      imageUrl={course.imageUrl}
      teacherName={course.teacherName}
      title={course.title}
      days={course.days}
      startTime={course.startTime}
      endTime={course.endTime}
      rating={course.rating}
      reviews={course.reviews}
      price={course.price}
      isHeartButton={course.isHeartButton}
      defaultFavorite={course.defaultFavorite}
      onClick={() => handleCardClick(course.courseId)}
    />
  );

  return (
    <div className="flex w-full flex-col gap-[2.4375rem]">
      <span className="typo-title-4 pt-[1.25rem] text-gray-600">
        총 {cardItems.length}건
      </span>

      <CourseCardGrid data={cardItems} renderCard={renderCourseCards} />
    </div>
  );
};

export default CourseTabContent;
