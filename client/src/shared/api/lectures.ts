import { createApi } from "@/shared/api/core/createApi";
import { useQuery } from "@tanstack/react-query";
import type { Components } from "@/shared/types/openapi/openapi-type";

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

export type VideoStreamResponse = Components["schemas"]["VideoStreamResponse"];

/* Lecture */
// 강의 단일 조회 (강사, 수강생)
export const getLecture = (lectureId: number) =>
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
export const getTeacherWidget = (lectureId: number) =>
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

const getNextVideoWidget = (lectureId: number) =>
  lectureApi.get<Components["schemas"]["NextVideoWidgetResponse"]>(
    `/${lectureId}/widgets/next-video`
  );

// 강좌의 커리큘럼
export const getLectureCurriculum = (lectureId: number) =>
  lectureApi.get<LectureCurriculumResponse>(`/${lectureId}/curriculum`);

// 동영상 스트리밍 요청
const streamVideo = (lectureId: number, chapterId: number, videoId: number) =>
  lectureApi.post<VideoStreamResponse, void>(
    `/${lectureId}/chapters/${chapterId}/video/${videoId}/stream`
  );

// 동영상 스트리밍 쿠키 리프레시 요청
const refreshVideoSignedCookie = async (
  lectureId: number,
  chapterId: number,
  videoId: number
) => {
  await lectureApi.post<void, void>(
    `/${lectureId}/chapters/${chapterId}/video/${videoId}/refresh`
  );
  return { success: true, timestamp: Date.now() };
};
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
    queryKey: [lectureId, "qna", "my", "widget"],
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

export const useNextVideoWidget = (lectureId: number) => {
  return useQuery({
    queryKey: ["lecture", lectureId, "widget", "next-video"],
    queryFn: () => getNextVideoWidget(lectureId),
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

// 동영상 스트리밍 요청
export const useStreamVideo = (
  lectureId: number,
  chapterId: number,
  videoId: number
) => {
  return useQuery({
    queryKey: ["streamVideo", lectureId, chapterId, videoId],
    queryFn: () => streamVideo(lectureId, chapterId, videoId),
    enabled: !!lectureId && !!chapterId && !!videoId,
  });
};

// 동영상 스트리밍 쿠키 리프레시 요청
export const useRefreshVideoSignedCookie = (
  lectureId: number,
  chapterId: number,
  videoId: number,
  refreshTime: number = 60000, // 기본값 60초
  enabled: boolean
) => {
  return useQuery({
    queryKey: ["refreshVideoSignedCookie", lectureId, chapterId, videoId],
    queryFn: () => refreshVideoSignedCookie(lectureId, chapterId, videoId),
    enabled: !!lectureId && !!chapterId && !!videoId && enabled,
    refetchInterval: refreshTime,
    refetchIntervalInBackground: true,
    staleTime: 0,
  });
};
