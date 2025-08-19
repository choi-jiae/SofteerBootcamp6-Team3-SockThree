import { createApi } from "@/shared/api/core/createApi";
import { useQuery } from "@tanstack/react-query";
import type { Components } from "@/shared/types/openapi-type";
import { useAuth } from "@/shared/hook/useAuth";
import { getVideoProgressByLectureId } from "@/domain/student/api/videos";

/* endpoint 정의 */
const lectureApi = createApi("/lectures");

/* Lecture 관련 타입 정의 */
export type Pageable = Components["schemas"]["Pageable"];
export type LectureResponse = Components["schemas"]["LectureResponse"];
export type TeacherWidgetResponse =
  Components["schemas"]["TeacherWidgetResponse"];
export type LectureStatisticsResponse =
  Components["schemas"]["LectureStatisticsResponse"];
export type ReviewWidgetResponse =
  Components["schemas"]["ReviewWidgetResponse"];
export type QnaWidgetResponse = Components["schemas"]["QnaWidgetResponse"];
export type AssignmentWidgetResponse =
  Components["schemas"]["AssignmentWidgetResponse"];

export type LectureBannerResponse =
  Components["schemas"]["LectureBannerResponse"];

export type LectureInfoWidgetResponse =
  Components["schemas"]["LectureInfoWidgetResponse"];

export type QnaItem = Components["schemas"]["QnaItem"];

export type LectureCurriculumResponse =
  Components["schemas"]["LectureCurriculumResponse"];

/* Lecture */
// 강의 단일 조회 (강사, 수강생)
const getLecture = (lectureId: number) =>
  lectureApi.get<LectureResponse>(`/${lectureId}`);

// 강좌 배너 정보
const getLectureBanner = (lectureId: number) =>
  lectureApi.get<LectureBannerResponse>(`/${lectureId}/banner`);

// 강좌 사이드바 정보
const getLectureInfoSideBar = (lectureId: number) =>
  lectureApi.get<LectureInfoWidgetResponse>(
    `/${lectureId}/side-widget/lecture-info`
  );

/* Widget  */
// 강사 정보 위젯 데이터 조회 (수강생, 강사)
const getTeacherWidget = (lectureId: number) =>
  lectureApi.get<TeacherWidgetResponse>(`/${lectureId}/widgets/teacher`);

// 강좌 수강생 통계 조회 (강사, 수강생)
const getLectureStatistics = (lectureId: number) =>
  lectureApi.get<LectureStatisticsResponse>(`/${lectureId}/widgets/statistics`);

// 리뷰 위젯 데이터 조회 (수강생, 강사)
const getReviewWidget = (lectureId: number) =>
  lectureApi.get<ReviewWidgetResponse>(`/${lectureId}/widgets/review`);

// QNA 위젯 데이터 조회 (수강생, 강사)
const getQnaWidget = (lectureId: number) =>
  lectureApi.get<QnaWidgetResponse>(`/${lectureId}/widgets/qna`);

// 과제 위젯 데이터 조회 (수강생, 강사)
const getAssignmentWidget = (lectureId: number) =>
  lectureApi.get<AssignmentWidgetResponse>(`/${lectureId}/widgets/assignment`);

// 강좌의 커리큘럼
const getLectureCurriculum = (lectureId: number) =>
  lectureApi.get<LectureCurriculumResponse>(`/${lectureId}/curriculum`);

// ========================
//  * lectures API 훅 정의 *
// ========================

// 강의 단일 조회
export const useLecture = (lectureId: number) => {
  return useQuery({
    queryKey: ["lecture", lectureId],
    queryFn: () => getLecture(lectureId),
    enabled: !!lectureId,
  });
};

// 강좌 배너 정보 조회
export const useLectureBanner = (lectureId: number) => {
  return useQuery({
    queryKey: ["lecture", lectureId, "banner"],
    queryFn: () => getLectureBanner(lectureId),
    enabled: !!lectureId,
  });
};

// 강좌 사이드바 정보 조회
export const useLectureInfoSideBar = (lectureId: number) => {
  return useQuery({
    queryKey: ["lecture", lectureId, "side-widget", "lecture-info"],
    queryFn: () => getLectureInfoSideBar(lectureId),
    enabled: !!lectureId,
  });
};

// 강사 정보 위젯 조회
export const useTeacherWidget = (lectureId: number) => {
  return useQuery({
    queryKey: ["lecture", lectureId, "widget", "teacher"],
    queryFn: () => getTeacherWidget(lectureId),
    enabled: !!lectureId,
  });
};

// 강좌 수강생 통계 조회
export const useLectureStatistics = (lectureId: number) => {
  return useQuery({
    queryKey: ["lecture", lectureId, "widget", "statistics"],
    queryFn: () => getLectureStatistics(lectureId),
    enabled: !!lectureId,
  });
};

// 리뷰 위젯 조회
export const useReviewWidget = (lectureId: number) => {
  return useQuery({
    queryKey: ["lecture", lectureId, "widget", "review"],
    queryFn: () => getReviewWidget(lectureId),
    enabled: !!lectureId,
  });
};

// QNA 위젯 조회
export const useQnaWidget = (lectureId: number) => {
  return useQuery({
    queryKey: ["lecture", lectureId, "widget", "qna"],
    queryFn: () => getQnaWidget(lectureId),
    enabled: !!lectureId,
  });
};

// 과제 위젯 조회
export const useAssignmentWidget = (lectureId: number) => {
  return useQuery({
    queryKey: ["lecture", lectureId, "widget", "assignment"],
    queryFn: () => getAssignmentWidget(lectureId),
    enabled: !!lectureId,
  });
};

// 강좌 커리큘럼 조회
export const useLectureCurriculum = (lectureId: number) => {
  return useQuery({
    queryKey: ["lecture", lectureId, "curriculum"],
    queryFn: () => getLectureCurriculum(lectureId),
    enabled: !!lectureId,
  });
};

// 강좌 커리큘럼과 비디오 진행 상황을 함께 조회
// 수강생의 경우 비디오 진행 상황도 함께 조회
// 강사일 경우 비디오 진행 상황은 조회하지 않음
export const useLectureWithVideoProgress = (lectureId: number, pageable: Pageable) => {
  const lectureCurriculumQuery = useQuery({
    queryKey: ["lecture", lectureId, "curriculum"],
    queryFn: () => getLectureCurriculum(lectureId),
    enabled: !!lectureId,
  });

  const { userType } = useAuth();

  if (userType === "student") {
    const videoProgressQuery = useQuery({
      queryKey: ["videoProgress", lectureId],
      queryFn: () => getVideoProgressByLectureId(lectureId, pageable),
    });

    return {
      lectureCurriculumQuery,
      videoProgressQuery,
      isLoading: lectureCurriculumQuery.isLoading || videoProgressQuery.isLoading,
    };
  } else {
    return {
      lectureCurriculumQuery,
      isLoading: lectureCurriculumQuery.isLoading,
    };
  }
};
