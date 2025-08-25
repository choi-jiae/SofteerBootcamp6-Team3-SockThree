import { createApi } from "@/shared/api/core/createApi";
import type { Components } from "@/shared/types/openapi-type";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

/* endpoint 정의 */
const lecturesApi = createApi("/lectures");

/* 쿼리 키 정의 */
const videoKeys = {
  root: ["video"] as const,
  lectures: () => [...videoKeys.root, "lectures"] as const,
  lecture: (lectureId: number) => [...videoKeys.lectures(), lectureId] as const,
  chapter: (lectureId: number, chapterId: number) =>
    [...videoKeys.lecture(lectureId), "chapter", chapterId] as const,
  upload: (lectureId: number, chapterId: number) =>
    [...videoKeys.chapter(lectureId, chapterId), "upload"] as const,
} as const;

/* Lecture 관련 타입 정의 */
export type LectureResponse = Components["schemas"]["LectureResponse"];
export type LectureCreateRequest =
  Components["schemas"]["LectureCreateRequest"];
export type LectureUpdateRequest =
  Components["schemas"]["LectureUpdateRequest"];
export type UploadTimeCreateRequest =
  Components["schemas"]["UploadTimeCreateRequest"];
export type UploadTimeResponse = Components["schemas"]["UploadTimeResponse"];
export type WidgetSettingResponse =
  Components["schemas"]["WidgetSettingResponse"];
export type WidgetSettingUpdateRequest =
  Components["schemas"]["WidgetSettingUpdateRequest"];
export type MyLectureStatusWidgetResponse =
  Components["schemas"]["MyLectureStatusWidgetResponse"];
export type LectureSimpleCardResponse =
  Components["schemas"]["LectureSimpleCardResponse"];

/* Video 관련 타입 정의 */
type VideoUploadRequest = Components["schemas"]["VideoUploadRequest"];
type VideoUploadResponse = Components["schemas"]["VideoUploadResponse"];

/* Lecture */
// 강의 생성
export const createLecture = async ({
  request,
  file,
}: {
  request: LectureCreateRequest;
  file?: File;
}) => {
  const form = new FormData();
  // JSON 파트는 application/json 으로 명확히
  form.append(
    "request",
    new Blob([JSON.stringify(request)], { type: "application/json" })
  );
  if (file) form.append("file", file);

  return lecturesApi.post<LectureResponse, LectureCreateRequest>("", form);
};

// 강의 수정
const updateLecture = (
  lectureId: number,
  data: { request: LectureUpdateRequest; file?: File }
) => {
  const formData = new FormData();
  formData.append("request", JSON.stringify(data.request));

  if (data.file) {
    formData.append("file", data.file);
  }

  return lecturesApi.put<LectureResponse, FormData>(`/${lectureId}`, formData);
};

// 강의 삭제
const deleteLecture = (lectureId: number) =>
  lecturesApi.del<void>(`/${lectureId}`);

// 나의 강의 현황 사이드바 위젯
const getMyLectureStatusWidget = (lectureId: number) =>
  lecturesApi.get<MyLectureStatusWidgetResponse>(
    `/${lectureId}/side-widget/my-lecture-status`
  );

const getSidebarWidget = (lectureId: number) =>
  lecturesApi.get<Components["schemas"]["MyStudentStatusWidgetResponse"]>(
    `/${lectureId}/side-widget/my-students-status`
  );

const getTeacherLectures = () =>
  lecturesApi.get<LectureSimpleCardResponse[]>("/teacher");

/* Widget Setting */
// 위젯 설정 수정
const updateWidgetSettings = (
  lectureId: number,
  data: WidgetSettingUpdateRequest
) =>
  lecturesApi.put<WidgetSettingResponse[], WidgetSettingUpdateRequest>(
    `/${lectureId}/widget-settings`,
    data
  );

/* Video */
// 영상 업로드
const createPresignedUrl = (
  lectureId: number,
  chapterId: number,
  data: VideoUploadRequest
) =>
  lecturesApi.post<VideoUploadResponse, VideoUploadRequest>(
    `/${lectureId}/chapters/${chapterId}/video`,
    data
  );

export const checkMyLecture = (lectureId: number) =>
  lecturesApi.get<Record<string, boolean>>(`/${lectureId}/check`);

// ========================
//   * lectures API 훅  *
// ========================

export const useCheckOwner = (lectureId: number) => {
  return useQuery({
    queryKey: ["lecture", lectureId, "check-owner"],
    queryFn: () => checkMyLecture(lectureId),
    enabled: !!lectureId,
  });
};

// 강의 생성 (Mutation)
type CreateLectureVars = {
  request: LectureCreateRequest;
  file?: File;
};

export const useCheckMyLecture = (lectureId: number) => {
  return useQuery({
    queryKey: ["lecture", lectureId, "check"],
    queryFn: () => checkMyLecture(lectureId),
    enabled: !!lectureId,
  });
};

export const useCreateLecture = () => {
  const qc = useQueryClient();
  return useMutation<LectureResponse, unknown, CreateLectureVars>({
    mutationFn: createLecture,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["lectures"] });
    },
  });
};

// 강의 수정 (Mutation)
export const useUpdateLecture = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      lectureId,
      data,
    }: {
      lectureId: number;
      data: { request: LectureUpdateRequest; file?: File };
    }) => updateLecture(lectureId, data),
    onSuccess: async (_, variables) => {
      await queryClient.invalidateQueries({ queryKey: ["lectures"] });
      await queryClient.invalidateQueries({
        queryKey: ["lecture", variables.lectureId],
      });
    },
  });
};

// 강의 삭제 (Mutation)
export const useDeleteLecture = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteLecture,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["lectures"] });
    },
  });
};

export const useTeacherLectures = () => {
  return useQuery({
    queryKey: ["teacherLectures"],
    queryFn: getTeacherLectures,
  });
};

// 나의 강의 현황 위젯 조회 (Query)
export const useMyLectureStatusWidget = (lectureId: number) => {
  return useQuery({
    queryKey: ["lecture", lectureId, "my-status-widget"],
    queryFn: () => getMyLectureStatusWidget(lectureId),
    enabled: !!lectureId,
  });
};

export const useInstructorSidebarWidget = (lectureId: number) => {
  return useQuery({
    queryKey: ["lecture", lectureId, "instructor-sidebar-widget"],
    queryFn: () => getSidebarWidget(lectureId),
    enabled: !!lectureId,
  });
};

// 위젯 설정 수정 (Mutation)
export const useUpdateWidgetSettings = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      lectureId,
      data,
    }: {
      lectureId: number;
      data: WidgetSettingUpdateRequest;
    }) => updateWidgetSettings(lectureId, data),
    onSuccess: async (_, variables) => {
      await queryClient.invalidateQueries({
        queryKey: ["lecture", variables.lectureId, "widget-settings"],
      });
    },
  });
};

export const useCreatePresignedUrl = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      lectureId,
      chapterId,
      data,
    }: {
      lectureId: number;
      chapterId: number;
      data: VideoUploadRequest;
    }) => createPresignedUrl(lectureId, chapterId, data),
    onSuccess: (response, { lectureId, chapterId }) => {
      qc.setQueryData(videoKeys.upload(lectureId, chapterId), response);
      qc.invalidateQueries({ queryKey: ["lecture", lectureId, "curriculum"] });
    },
  });
};
