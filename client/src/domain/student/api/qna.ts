import { createApi } from "@/shared/api/core/createApi.ts";
import type { GetResponse, PostRequest } from "@/shared/utils/apiTypeMapper.ts";
import type { components } from "@/shared/types/openapi/openapi";
import { useMutation, useQueryClient } from "@tanstack/react-query";

/* Endpoint 정의 */
const qnaApi = createApi("/qna");

/* QnA 관련 타입 정의 - apiTypeMapper 사용 */
export type Pageable = components["schemas"]["Pageable"];
export type LectureQnaResponse = GetResponse<"/qna/{qnaId}">;
export type PageLectureQnaResponse =
  GetResponse<"/qna/lectures/{lectureId}/my">;
export type LectureQnaRequest = PostRequest<"/qna">;

export const getQna = (qnaId: number) =>
  qnaApi.get<LectureQnaResponse>(`/${qnaId}`);

export const getMyQna = (lectureId: number, pageable: Pageable) =>
  qnaApi.get<PageLectureQnaResponse>(`/lectures/${lectureId}/my`, pageable);

export const postQna = (data: components["schemas"]["LectureQnaRequest"]) =>
  qnaApi.post<
    components["schemas"]["LectureQnaResponse"],
    components["schemas"]["LectureQnaRequest"]
  >("", data);

export const getQnaByLecture = (lectureId: number, pageable: Pageable) => () =>
  qnaApi.get<GetResponse<"/qna/lectures/{lectureId}">>(
    `/lectures/${lectureId}`,
    pageable
  );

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
