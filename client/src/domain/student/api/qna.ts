import { createApi } from "@/shared/api/core/createApi.ts";
import type { Components } from "@/shared/types/openapi/openapi-type";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { components } from "@/shared/types/openapi/openapi";

/* Endpoint 정의 */
const qnaApi = createApi("/qna");

/* QnA 관련 타입 정의 */
export type Pageable = components["schemas"]["Pageable"];
type PageLectureQnaResponse = components["schemas"]["PageLectureQnaResponse"];

export const getQna = (qnaId: number) =>
  qnaApi.get<Components["schemas"]["LectureQnaResponse"]>(`/${qnaId}`);

export const getMyQna = (lectureId: number, pageable: Pageable) =>
  qnaApi.get<Components["schemas"]["PageLectureQnaResponse"]>(
    `/lectures/${lectureId}/my`,
    pageable
  );

export const postQna = (data: Components["schemas"]["LectureQnaRequest"]) =>
  qnaApi.post<
    Components["schemas"]["LectureQnaResponse"],
    Components["schemas"]["LectureQnaRequest"]
  >("", data);

export const getQnaByLecture = (lectureId: number, pageable: Pageable) => () =>
  qnaApi.get<PageLectureQnaResponse>(`/lectures/${lectureId}`, pageable);

export const useCreateQuestion = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: postQna,
    onSuccess: async (res) => {
      await qc.invalidateQueries({ queryKey: [res.lectureId, "qna"] });
      await qc.invalidateQueries({ queryKey: [res.lectureId, "qna", "my"] });
    },
  });
};
