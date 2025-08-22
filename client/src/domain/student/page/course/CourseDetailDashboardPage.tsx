import StudentStatsWidget from "@/shared/components/widgets/StudentStatsWidget";
import InstructorInfoWidget from "@/shared/components/widgets/InstructorInfoWidget";
import { useLectureWidgets } from "@/shared/hook/api/useLectureWidgets";
import { useParams } from "react-router";
import type { LectureStatisticsResponse } from "@/shared/api/lectures";
import ReviewWidgets from "@/shared/components/widgets/ReviewWidget";
import QuestionWidget from "@/shared/components/widgets/QuestionWidget";
import NextLectureWidget from "@/shared/components/widgets/NextLectureWidget.tsx";

const CourseDetailDashboardPage = () => {
  const { courseId: lectureId } = useParams<{ courseId: string }>();
  if (!lectureId) {
    throw new Error("lectureId is required");
  }
  const { statistics, teacher: instructorData } = useLectureWidgets(
    Number(lectureId)
  );

  const statisticsData = statistics.data || mockStatisticsData;

  return (
    <div className="flex w-full flex-col gap-[1rem]">
      <div className="flex flex-row gap-[1rem]">
        <InstructorInfoWidget
          size="large"
          instructorInfo={instructorData.data}
        />
        <InstructorInfoWidget
          size="small"
          instructorInfo={instructorData.data}
        />
      </div>
      <div className="flex flex-row gap-[1rem]">
        <ReviewWidgets size="large" />
        <ReviewWidgets size="small" />
      </div>
      <div className="flex flex-row gap-[1rem]">
        <NextLectureWidget size="large" />
        <NextLectureWidget size="small" />
      </div>
      <div className="flex flex-row gap-[1rem]">
        <QuestionWidget size="large" />
        <QuestionWidget size="small" />
      </div>

      <div className="flex flex-row gap-[1rem]">
        <StudentStatsWidget
          size="large"
          videoStatistics={statisticsData.videoStatistics}
          assignmentStatistics={statisticsData.assignmentStatistics}
          ageGroupStatistics={statisticsData.ageGroupStatistics}
        />
        <StudentStatsWidget
          size="small"
          videoStatistics={statisticsData.videoStatistics}
          assignmentStatistics={statisticsData.assignmentStatistics}
          ageGroupStatistics={statisticsData.ageGroupStatistics}
        />
      </div>
    </div>
  );
};

export default CourseDetailDashboardPage;

// 목데이터 - 통계 정보
const mockStatisticsData: LectureStatisticsResponse = {
  videoStatistics: {
    averageWatchedVideos: 8,
    completedStudentsCount: 142,
  },
  assignmentStatistics: {
    recentAssignments: [
      {
        assignmentId: 1,
        assignmentName: "1회차",
        submissionRate: 85,
        submittedCount: 0,
        totalStudentCount: 0,
      },
      {
        assignmentId: 2,
        assignmentName: "2회차",
        submissionRate: 92,
        submittedCount: 0,
        totalStudentCount: 0,
      },
      {
        assignmentId: 3,
        assignmentName: "3회차",
        submissionRate: 78,
        submittedCount: 0,
        totalStudentCount: 0,
      },
      {
        assignmentId: 4,
        assignmentName: "4회차",
        submissionRate: 88,
        submittedCount: 0,
        totalStudentCount: 0,
      },
      {
        assignmentId: 5,
        assignmentName: "4회차",
        submissionRate: 20,
        submittedCount: 0,
        totalStudentCount: 0,
      },
    ],
  },
  ageGroupStatistics: [
    { ageGroup: "20대", femaleCount: 45, maleCount: 38 },
    { ageGroup: "30대", femaleCount: 67, maleCount: 89 },
    { ageGroup: "40대", femaleCount: 52, maleCount: 74 },
    { ageGroup: "50대", femaleCount: 34, maleCount: 56 },
    { ageGroup: "60대+", femaleCount: 18, maleCount: 29 },
  ],
};
