import * as React from "react";
import type { StudentStatsWidgetProps } from "@/shared/components/widgets/StudentStatsWidget";
import { useAssignmentsByLectureId } from "@/shared/api/assignments.ts";
import { useNumberParams } from "@/shared/hook/useNumberParams.ts";

export const useStudentStatsWidget = ({
  videoStatistics,
  assignmentStatistics,
  ageGroupStatistics,
}: Partial<StudentStatsWidgetProps>) => {
  const { courseId: lectureId } = useNumberParams(["courseId"]);
  if (!lectureId) {
    throw new Error("lectureId is required");
  }
  const { data: assignmentStatInfo } = useAssignmentsByLectureId(lectureId);
  const assignmentLen = assignmentStatInfo?.length ?? 0;
  const recentLen = assignmentStatistics?.recentAssignments?.length ?? 0;

  return React.useMemo(() => {
    const hasVideoData =
      videoStatistics &&
      (videoStatistics.averageWatchedVideos > 0 ||
        videoStatistics.completedStudentsCount > 0);

    const hasAssignmentData = assignmentStatistics
      ? assignmentStatistics.recentAssignments?.length > 0
      : false;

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
      assignmentStatistics?.recentAssignments
        ?.slice()
        .sort((a, b) => a.assignmentId - b.assignmentId) // assignmentId 기준 오름차순 정렬
        .map((assignment, index) => ({
          name: `${assignmentLen - recentLen + index + 1}회차`,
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
