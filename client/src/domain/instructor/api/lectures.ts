import { createApi } from "@/shared/api/core/createApi";
import type {
  GetResponse,
  PostResponse,
  PutResponse,
  PostRequest,
  PutRequest,
} from "@/shared/utils/apiTypeMapper.ts";
import type { components } from "@/shared/types/openapi/openapi";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

/* endpoint 정의 */
const lecturesApi = createApi("/lectures");

/* Lecture 관련 타입 정의 - apiTypeMapper 사용 */
export type LectureResponse = GetResponse<"/lectures/{lectureId}">;
export type LectureCreateRequest =
  components["schemas"]["LectureCreateRequest"];
export type LectureUpdateRequest = PutRequest<"/lectures/{lectureId}">;
export type UploadTimeCreateRequest =
  components["schemas"]["UploadTimeCreateRequest"];
export type UploadTimeResponse = components["schemas"]["UploadTimeResponse"];
export type WidgetSettingResponse =
  GetResponse<"/lectures/{lectureId}/widget-settings">;
export type WidgetSettingUpdateRequest =
  PutRequest<"/lectures/{lectureId}/widget-settings">;
export type MyLectureStatusWidgetResponse =
  GetResponse<"/lectures/{lectureId}/side-widget/my-lecture-status">;
export type LectureSimpleCardResponse =
  components["schemas"]["LectureSimpleCardResponse"];
export type MyStudentStatusWidgetResponse =
  GetResponse<"/lectures/{lectureId}/side-widget/my-students-status">;
export type TeacherLecturesResponse = GetResponse<"/lectures/teacher">;
export type LectureCheckResponse = GetResponse<"/lectures/{lectureId}/check">;

/* Video 관련 타입 정의 - apiTypeMapper 사용 */
type VideoUploadRequest =
  PostRequest<"/lectures/{lectureId}/chapters/{chapterId}/video">;
type VideoUploadResponse =
  PostResponse<"/lectures/{lectureId}/chapters/{chapterId}/video">;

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

  return lecturesApi.post<PostResponse<"/lectures">, FormData>("", form);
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

  return lecturesApi.put<PutResponse<"/lectures/{lectureId}">, FormData>(
    `/${lectureId}`,
    formData
  );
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
  lecturesApi.get<MyStudentStatusWidgetResponse>(
    `/${lectureId}/side-widget/my-students-status`
  );

const getTeacherLectures = () =>
  lecturesApi.get<TeacherLecturesResponse>("/teacher");

/* Widget Setting */
// 위젯 설정 수정
const updateWidgetSettings = (
  lectureId: number,
  data: WidgetSettingUpdateRequest
) =>
  lecturesApi.put<
    PutResponse<"/lectures/{lectureId}/widget-settings">,
    WidgetSettingUpdateRequest
  >(`/${lectureId}/widget-settings`, data);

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
  lecturesApi.get<LectureCheckResponse>(`/${lectureId}/check`);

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
      qc.setQueryData(
        [
          "video",
          "lectures",
          lectureId,
          "chapter",
          chapterId,
          "chapter",
          "upload",
        ],
        response
      );
      qc.invalidateQueries({ queryKey: ["lecture", lectureId, "curriculum"] });
    },
  });
};
