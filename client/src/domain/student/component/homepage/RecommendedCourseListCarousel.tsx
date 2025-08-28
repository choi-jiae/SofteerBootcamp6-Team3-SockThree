import RecommendedCourseListItem from "@/domain/student/component/homepage/RecommendedCourseListItem";
import { useCarousel } from "@/domain/student/hook/useCarousel";

interface listItemData {
  courseId: number;
  teacherName: string;
  courseTitle: string;
  courseDays: string[];
  nowStudents: number;
  maxStudents: number;
}

const COURSES_PER_PAGE = 3;
const ITEM_HEIGHT = 52.5;
const AUTO_INTERVAL = 2000;
const TRANSITION_DURATION = 700;

interface RecommendListCarouselProps {
  recommendedListItems: listItemData[];
}

const RecommendedCourseListCarousel = ({
  recommendedListItems,
}: RecommendListCarouselProps) => {
  const {
    carouselListItems,
    offsetY,
    isTransition,
    handleMouseEnter,
    handleMouseLeave,
  } = useCarousel({
    originalListItems: recommendedListItems || [],
    itemHeight: ITEM_HEIGHT,
    itemsPerPage: COURSES_PER_PAGE,
    autoInterval: AUTO_INTERVAL,
    transitionDuration: TRANSITION_DURATION,
  });

  const transitionMap = {
    700: "duration-700 ease-in-out",
  };

  const transitionClass = isTransition
    ? transitionMap[TRANSITION_DURATION]
    : `transition-none`;

  return (
    <div className="z-0 h-[10.4375rem] w-full overflow-hidden">
      <ul
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className={`transition-transform ${transitionClass}`}
        style={{
          transform: `translateY(-${offsetY}px)`,
        }}
      >
        {carouselListItems.map((course: listItemData, index) => (
          <RecommendedCourseListItem
            key={`${course.courseId}-${index}`}
            listItemData={course}
          />
        ))}
      </ul>
    </div>
  );
};

export default RecommendedCourseListCarousel;
