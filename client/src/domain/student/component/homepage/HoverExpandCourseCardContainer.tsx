import { useState } from "react";
import HoverExpandCourseCard from "@/domain/student/component/homepage/HoverExpandCourseCard";
import { useNearlyFullLectureCards } from "@/domain/student/api/lectures";
import type { LectureBannerResponse } from "@/shared/api/lectures";

const HoverExpandCourseCardView = () => {
  const expandedCardIndex = 2;
  const [activeId, setActiveId] = useState(expandedCardIndex);
  const { nearlyFullLecturesData, teacherQueries } =
    useNearlyFullLectureCards(7);

  const toCardDataVM = () => {
    if (!nearlyFullLecturesData?.content) return [];

    return nearlyFullLecturesData.content.map(
      (lecture: LectureBannerResponse, idx: number) => {
        const teacherData = teacherQueries[idx]?.data;

        return {
          id: lecture.lectureId,
          title: lecture.name,
          mainCategoryName: lecture.mainCategoryName,
          subCategoryName: lecture.subCategoryName,
          teacherName: teacherData?.name || "강사 정보 없음",
          teacherImg: teacherData?.profileImageUrl || "/default-teacher.png",
          nowStudents: lecture.enrolledStudentCount || 0,
          maxStudents: lecture.maxStudentCount || 0,
          courseImg: lecture.presignedImageURL || "/default-course.png",
        };
      }
    );
  };

  console.log("toCardDataVM", toCardDataVM(), nearlyFullLecturesData);

  return (
    <div className="flex h-[21.3125rem] w-full flex-row items-center justify-center gap-2 px-4">
      {toCardDataVM().map((card, index) => (
        <div key={index} onMouseEnter={() => setActiveId(index)}>
          <HoverExpandCourseCard
            cardData={card}
            isActive={index === activeId}
          />
        </div>
      ))}
    </div>
  );
};

export default HoverExpandCourseCardView;
