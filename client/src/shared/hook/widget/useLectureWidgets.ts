import {
  useLectureStatistics,
  useTeacherWidget,
  useReviewWidget,
  useQnaWidget,
  useAssignmentWidget,
} from "@/shared/api/lectures";

export const useLectureWidgets = (lectureId: number) => {
  const statistics = useLectureStatistics(lectureId);
  const teacher = useTeacherWidget(lectureId);
  const review = useReviewWidget(lectureId);
  const qna = useQnaWidget(lectureId);
  const assignment = useAssignmentWidget(lectureId);

  const queries = [statistics, teacher, review, qna, assignment];

  const isPending = queries.some((query) => query.isPending);
  const isFetching = queries.some((query) => query.isFetching);
  const isAllSuccess = queries.every((query) => query.isSuccess);
  const hasError = queries.some((query) => query.isError);

  return {
    statistics,
    teacher,
    review,
    qna,
    assignment,
    isPending,
    isFetching,
    isAllSuccess,
    hasError,
    errors: {
      statistics: statistics.error,
      teacher: teacher.error,
      review: review.error,
      qna: qna.error,
      assignment: assignment.error,
    },
  };
};
