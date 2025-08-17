import * as React from "react";
import type { StudentStatsWidgetProps } from "@/domain/student/component/widgets/StudentStatsWidget";

export const useStudentStatsState = ({
  videoStatistics,
  assignmentStatistics,
  ageGroupStatistics,
}: Pick<
  StudentStatsWidgetProps,
  "videoStatistics" | "assignmentStatistics" | "ageGroupStatistics"
>) => {
  return React.useMemo(() => {
    const hasVideoData =
      videoStatistics &&
      (videoStatistics.averageWatchedVideos > 0 ||
        videoStatistics.completedStudentsCount > 0);

    const hasAssignmentData =
      assignmentStatistics?.recentAssignments?.length > 0;

    const hasAgeData = ageGroupStatistics && ageGroupStatistics.length > 0;

    const videoMetrics = {
      top: {
        label: "평균 시청 동영상",
        value: `${videoStatistics?.averageWatchedVideos ?? 0}개`,
      },
      bottom: {
        label: "완강 학생",
        value: `${videoStatistics?.completedStudentsCount ?? 0}명`,
      },
    };

    const assignmentChartData =
      assignmentStatistics?.recentAssignments?.map((assignment) => ({
        name: assignment.assignmentName,
        value: assignment.submissionRate,
      })) ?? [];

    const ageChartData =
      ageGroupStatistics?.map((ageGroup) => ({
        subject: ageGroup.ageGroup,
        female: ageGroup.femaleCount,
        male: ageGroup.maleCount,
      })) ?? [];

    return {
      hasVideoData,
      hasAssignmentData,
      hasAgeData,
      hasAnyData: hasVideoData || hasAssignmentData || hasAgeData,
      videoMetrics,
      assignmentChartData,
      ageChartData,
    };
  }, [videoStatistics, assignmentStatistics, ageGroupStatistics]);
};
