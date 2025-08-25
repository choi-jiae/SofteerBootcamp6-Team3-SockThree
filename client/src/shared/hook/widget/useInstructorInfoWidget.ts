import type { TeacherWidgetResponse } from "@/shared/api/lectures";

type Bullet = { id: number; text: string };

export const useInstructorWidget = (
  instructorInfo?: TeacherWidgetResponse,
  job?: string
) => {
  if (!instructorInfo) {
    return {};
  }
  const {
    profileImageUrl,
    name,
    qnaResponseRate,
    averageReviewRating,
    instruction: tagline,
    careerList,
    totalLectureCount,
    totalStudentCount,
    experienceCareerCount,
    certificateCareerCount,
    totalReviewCount,
  } = instructorInfo;

  // 좌측 / 우측 3개씩 bullet 분리
  const leftBullets: Bullet[] = careerList
    .slice(0, 3)
    .map((text, index) => ({ id: index + 1, text }));

  const rightBullets: Bullet[] = careerList
    .slice(3, 6)
    .map((text, index) => ({ id: index + 4, text }));

  // 별점 반올림
  const rating = averageReviewRating.toFixed(1);

  // 통계 정보
  const stats = [
    {
      key: "totalClasses",
      label: "총 강좌 진행 수",
      value: `${totalLectureCount.toString()}개`,
    },
    {
      key: "students",
      label: "참여 학생 수",
      value: `${totalStudentCount.toString()}명`,
    },
    {
      key: "experience",
      label: "경력",
      value: `${experienceCareerCount.toString()}년`,
    },
    {
      key: "certs",
      label: "관련 자격증",
      value: `${certificateCareerCount.toString()}개`,
    },
    {
      key: "reviews",
      label: "리뷰",
      value: `${totalReviewCount.toString()}개`,
    },
    {
      key: "avgScore",
      label: "평균 강의 평가",
      value: rating,
    },
  ];

  return {
    profileImageUrl,
    name,
    qnaResponseRate,
    rating,
    tagline,
    job,
    leftBullets,
    rightBullets,
    stats,
  };
};
